import { useRef, useState } from 'react';
import type { SavedVehicle, TicketData } from '../piscool/types';
import { DEFAULT_VISIBILITY } from '../piscool/constants';
import { normalizeVehicleNo, vehicleList } from '../piscool/vehicles';
import VoiceButton from './VoiceButton';

// Quick entry for a run of cars: vehicle, empty weight, net, and the two
// times — everything else is inherited from the last ticket. «حفظ وإضافة
// اللي بعده» saves, bumps the serial, clears the car and weights, and
// keeps the date and times ready for the +2 / +3 minute step. The إجمالي
// is always الفارغ + الصافي, shown as it is typed.

interface QuickEntryProps {
  initialData: TicketData;
  existingTickets: TicketData[];
  // قائمة أرقام السيارات: recorded tare per vehicle, stuck to last edit.
  savedVehicles?: SavedVehicle[];
  onSave: (ticket: TicketData) => Promise<void>;
  onClose: () => void;
}

interface TimeParts { h12: string; m: string; ampm: 'AM' | 'PM' }

const parseDateTime = (value: string): { day: string; month: string; year: string; time: TimeParts } => {
    const fallback = () => {
        const d = new Date();
        const pad = (n: number) => n.toString().padStart(2, '0');
        return {
            day: pad(d.getDate()), month: pad(d.getMonth() + 1), year: String(d.getFullYear()),
            time: { h12: pad(d.getHours() % 12 || 12), m: pad(d.getMinutes()), ampm: (d.getHours() >= 12 ? 'PM' : 'AM') as 'AM' | 'PM' },
        };
    };
    if (!value) return fallback();
    const [datePart = '', timePart = ''] = value.split('T');
    const [year = '', month = '', day = ''] = datePart.split('-');
    const [h = '0', m = '00'] = timePart.split(':');
    const h24 = parseInt(h, 10);
    if (!day || !month || !year || Number.isNaN(h24)) return fallback();
    return {
        day, month, year,
        time: {
            h12: (h24 % 12 || 12).toString().padStart(2, '0'),
            m: m.padStart(2, '0'),
            ampm: h24 >= 12 ? 'PM' : 'AM',
        },
    };
};

const addMinutes = (time: TimeParts, minutes: number): TimeParts => {
    let h24 = parseInt(time.h12, 10) % 12;
    if (time.ampm === 'PM') h24 += 12;
    const total = (h24 * 60 + parseInt(time.m, 10) + minutes) % (24 * 60);
    const nextH24 = Math.floor(total / 60);
    return {
        h12: (nextH24 % 12 || 12).toString().padStart(2, '0'),
        m: (total % 60).toString().padStart(2, '0'),
        ampm: nextH24 >= 12 ? 'PM' : 'AM',
    };
};

const nextSerial = (serial: string): string => {
    const match = serial.match(/\d+$/);
    if (!match) return serial;
    const numPart = match[0];
    const next = (parseInt(numPart, 10) + 1).toString();
    return serial.slice(0, -numPart.length) + next.padStart(numPart.length, '0');
};

const normalizeDigits = (value: string) =>
    value
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .replace(/[\s-]/g, '')
        .toLowerCase();

const selectClass = 'min-h-[3.25rem] px-1 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base';
const inputClass = 'w-full min-h-[3.25rem] px-3 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg';

const QuickEntry = ({ initialData, existingTickets, savedVehicles = [], onSave, onClose }: QuickEntryProps) => {
    const entry = parseDateTime(initialData.entryDate);
    const exit = parseDateTime(initialData.exitDate);
    const [ticketNo, setTicketNo] = useState(initialData.ticketNo);
    // Picking a car from قائمة أرقام السيارات opens quick entry with its
    // number and recorded tare already filled.
    const [vehicleNo, setVehicleNo] = useState(initialData.vehicleNo || '');
    const [tare, setTare] = useState(initialData.tareWeight > 0 ? String(initialData.tareWeight) : '');
    // The tare value filled automatically from the vehicle list, so
    // changing the vehicle can replace it without touching a tare the
    // owner typed himself.
    const [autoTare, setAutoTare] = useState(initialData.tareWeight > 0 ? String(initialData.tareWeight) : '');
    const [net, setNet] = useState('');
    const [mode, setMode] = useState<'empty' | 'net'>(
        initialData.fieldVisibility?.netWeight === false ? 'empty' : 'net',
    );
    const [day, setDay] = useState(entry.day);
    const [month, setMonth] = useState(entry.month);
    const [year, setYear] = useState(entry.year);
    const [entryTime, setEntryTime] = useState<TimeParts>(entry.time);
    const [exitTime, setExitTime] = useState<TimeParts>(exit.time);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [saving, setSaving] = useState(false);
    const vehicleRef = useRef<HTMLInputElement>(null);

    const tareNum = parseFloat(tare) || 0;
    const netNum = parseFloat(net) || 0;
    const grossNum = tareNum + netNum;

    const vehicleKey = normalizeDigits(vehicleNo.trim());
    const serialKey = normalizeDigits(ticketNo.trim());
    const duplicateVehicle = vehicleKey
        ? existingTickets.find(t => normalizeDigits(t.vehicleNo.trim()) === vehicleKey)
        : undefined;
    const duplicateSerial = serialKey
        ? existingTickets.find(t => normalizeDigits(t.ticketNo.trim()) === serialKey)
        : undefined;

    // قائمة أرقام السيارات with each car's recorded tare (last edit).
    const vehicles = vehicleList(existingTickets, savedVehicles);
    const recordedFor = (value: string) =>
        vehicles.find(v => normalizeVehicleNo(v.vehicleNo) === normalizeVehicleNo(value.trim()));

    // Typing or picking a known vehicle fills its recorded tare. A tare
    // the owner typed himself is never overwritten; an auto-filled one
    // follows the vehicle (and clears when the vehicle is unknown).
    const applyVehicle = (value: string) => {
        setVehicleNo(value);
        const recorded = recordedFor(value);
        if (recorded && recorded.tareWeight > 0) {
            if (!tare || tare === autoTare) {
                setTare(String(recorded.tareWeight));
                setAutoTare(String(recorded.tareWeight));
            }
        } else if (tare && tare === autoTare) {
            setTare('');
            setAutoTare('');
        }
    };

    const recorded = vehicleNo.trim() ? recordedFor(vehicleNo) : undefined;

    const buildTicket = (): TicketData | null => {
        if (!vehicleNo.trim()) { setError('اكتب رقم السيارة الأول.'); return null; }
        if (tareNum <= 0) { setError('اكتب الوزن الفارغ.'); return null; }
        if (!ticketNo.trim()) { setError('اكتب رقم المسلسل.'); return null; }
        const dateStr = `${year}-${month}-${day}`;
        const timeStr = (t: TimeParts) => {
            let h24 = parseInt(t.h12, 10) % 12;
            if (t.ampm === 'PM') h24 += 12;
            return `${h24.toString().padStart(2, '0')}:${t.m}:00`;
        };
        return {
            ...initialData,
            id: crypto.randomUUID(),
            ticketNo: ticketNo.trim(),
            vehicleNo: vehicleNo.trim(),
            tareWeight: tareNum,
            netWeight: netNum,
            grossWeight: grossNum,
            entryDate: `${dateStr}T${timeStr(entryTime)}`,
            exitDate: `${dateStr}T${timeStr(exitTime)}`,
            printDate: dateStr,
            fieldVisibility: {
                ...DEFAULT_VISIBILITY,
                ...initialData.fieldVisibility,
                tareWeight: true,
                entryDate: true,
                grossWeight: mode === 'net',
                netWeight: mode === 'net',
                exitDate: mode === 'net',
            },
        };
    };

    const save = async (keepGoing: boolean) => {
        if (saving) return;
        setError('');
        const ticket = buildTicket();
        if (!ticket) return;
        setSaving(true);
        try {
            await onSave(ticket);
            if (!keepGoing) {
                onClose();
                return;
            }
            setNotice(`اتحفظ سند ${ticket.ticketNo} لسيارة ${ticket.vehicleNo}.`);
            setTicketNo(nextSerial(ticket.ticketNo));
            setVehicleNo('');
            setTare('');
            setAutoTare('');
            setNet('');
            vehicleRef.current?.focus();
        } catch {
            setError('تعذّر الحفظ، جرّب تاني.');
        } finally {
            setSaving(false);
        }
    };

    const timeRow = (
        label: string,
        time: TimeParts,
        setTime: (t: TimeParts) => void,
    ) => (
        <div>
            <span className="block text-sm font-medium text-slate-600 mb-1">{label}</span>
            <div className="flex items-center gap-1 sm:gap-2">
                <select aria-label={`${label} - صباحًا أو مساءً`} value={time.ampm} onChange={e => setTime({ ...time, ampm: e.target.value as 'AM' | 'PM' })} className={`${selectClass} w-16`}>
                    <option value="AM">ص</option>
                    <option value="PM">م</option>
                </select>
                <select aria-label={`${label} - الساعة`} value={time.h12} onChange={e => setTime({ ...time, h12: e.target.value })} className={`${selectClass} flex-1`}>
                    {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                        <option key={v} value={v}>{parseInt(v, 10)}</option>
                    ))}
                </select>
                <span className="font-bold text-slate-400">:</span>
                <select aria-label={`${label} - الدقيقة`} value={time.m} onChange={e => setTime({ ...time, m: e.target.value })} className={`${selectClass} flex-1`}>
                    {Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0')).map(v => (
                        <option key={v} value={v}>{v}</option>
                    ))}
                </select>
                <button type="button" onClick={() => setTime(addMinutes(time, 2))} className="min-h-[3.25rem] px-3 text-sm font-bold bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 border border-slate-300" aria-label={`زوّد ${label} دقيقتين`}>+2</button>
                <button type="button" onClick={() => setTime(addMinutes(time, 3))} className="min-h-[3.25rem] px-3 text-sm font-bold bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 border border-slate-300" aria-label={`زوّد ${label} ثلاث دقائق`}>+3</button>
            </div>
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-slate-900 mb-1">إدخال سريع</h2>
                <p className="text-sm text-slate-600 mb-4">
                    {initialData.entityName} · باقي بيانات السند وارثة آخر سند، والإجمالي بيتحسب لوحده: الفارغ + الصافي.
                </p>
                <div className="grid grid-cols-2 gap-3 mb-4">
                    <button type="button" onClick={() => setMode('empty')} aria-pressed={mode === 'empty'} className={`min-h-[3.5rem] px-4 rounded-md border-2 text-lg font-bold transition-colors ${mode === 'empty' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400'}`}>فاضي</button>
                    <button type="button" onClick={() => setMode('net')} aria-pressed={mode === 'net'} className={`min-h-[3.5rem] px-4 rounded-md border-2 text-lg font-bold transition-colors ${mode === 'net' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400'}`}>صافي</button>
                </div>
                <div className="mb-4">
                    <VoiceButton
                        label="إدخال بالصوت — قول رقم العربية والوزن"
                        hint="دوس الميكروفون وقول زي: «عربية 2435 فاضي 3860» وهيتكتبوا لوحدهم. لو قلت رقم العربية بس، الفاضي المسجل لها هيتملى من قائمة السيارات."
                        onEntry={(entry) => {
                            const filled: string[] = [];
                            if (entry.vehicleNo) {
                                setVehicleNo(entry.vehicleNo);
                                filled.push(`سيارة ${entry.vehicleNo}`);
                            }
                            if (entry.tareWeight && entry.tareWeight > 0) {
                                setTare(String(entry.tareWeight));
                                setAutoTare('');
                                filled.push(`فاضي ${entry.tareWeight.toLocaleString()} كجم`);
                            } else if (entry.vehicleNo) {
                                const known = recordedFor(entry.vehicleNo);
                                if (known && known.tareWeight > 0 && (!tare || tare === autoTare)) {
                                    setTare(String(known.tareWeight));
                                    setAutoTare(String(known.tareWeight));
                                    filled.push(`فاضي مسجل ${known.tareWeight.toLocaleString()} كجم`);
                                }
                            }
                            if (entry.netWeight && entry.netWeight > 0) {
                                setNet(String(entry.netWeight));
                                setMode('net');
                                filled.push(`صافي ${entry.netWeight.toLocaleString()} كجم`);
                            }
                            setError('');
                            setNotice(filled.length > 0
                                ? `اتكتب بالصوت: ${filled.join(' · ')}. راجع واحفظ.`
                                : 'سمعتك بس ما لقيتش أرقام. قول رقم العربية والوزن زي: عربية 2435 فاضي 3860.');
                        }}
                    />
                </div>
                {vehicles.length > 0 && (
                <div className="mb-4">
                    <span className="block text-sm font-medium text-slate-600 mb-2">قائمة أرقام السيارات — دوس على العربية والفاضي المسجل لها هيتملى</span>
                    <div className="flex flex-wrap gap-2">
                        {vehicles.slice(0, 8).map(v => (
                            <button
                                key={v.vehicleNo}
                                type="button"
                                onClick={() => applyVehicle(v.vehicleNo)}
                                aria-pressed={vehicleNo === v.vehicleNo}
                                aria-label={`اختيار سيارة ${v.vehicleNo} فاضي مسجل ${v.tareWeight.toLocaleString()} كجم`}
                                className={`min-h-[3rem] px-4 text-base font-bold rounded-md border-2 transition-colors ${vehicleNo === v.vehicleNo ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400'}`}
                            >
                                {v.vehicleNo}
                                {v.tareWeight > 0 && <span className="block text-xs font-medium">فاضي {v.tareWeight.toLocaleString()}</span>}
                            </button>
                        ))}
                    </div>
                </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="quick-vehicle" className="block text-sm font-medium text-slate-600 mb-1">رقم السيارة</label>
                        <input id="quick-vehicle" ref={vehicleRef} value={vehicleNo} onChange={e => applyVehicle(e.target.value)} inputMode="numeric" autoFocus className={inputClass} aria-label="رقم السيارة" list="quick-frequent-vehicles" />
                        <datalist id="quick-frequent-vehicles">
                            {vehicles.map(v => <option key={v.vehicleNo} value={v.vehicleNo} />)}
                        </datalist>
                    </div>
                    <div>
                        <label htmlFor="quick-serial" className="block text-sm font-medium text-slate-600 mb-1">رقم المسلسل</label>
                        <input id="quick-serial" value={ticketNo} onChange={e => setTicketNo(e.target.value)} inputMode="numeric" className={inputClass} aria-label="رقم المسلسل" />
                    </div>
                    <div className={mode === 'empty' ? 'col-span-2' : undefined}>
                        <label htmlFor="quick-tare" className="block text-sm font-medium text-slate-600 mb-1">الوزن الفارغ (كجم)</label>
                        <input id="quick-tare" value={tare} onChange={e => { setTare(e.target.value); if (e.target.value !== autoTare) setAutoTare(''); }} inputMode="numeric" type="number" className={inputClass} aria-label="الوزن الفارغ (كجم)" />
                    </div>
                    {mode === 'net' && (
                    <div>
                        <label htmlFor="quick-net" className="block text-sm font-medium text-slate-600 mb-1">الوزن الصافي (كجم)</label>
                        <input id="quick-net" value={net} onChange={e => setNet(e.target.value)} inputMode="numeric" type="number" className={inputClass} aria-label="الوزن الصافي (كجم)" />
                    </div>
                    )}
                </div>
                {mode === 'net' && (
                <p className="text-base font-bold text-slate-900 mt-3" role="status">
                    الوزن الإجمالي: {grossNum.toLocaleString()} كجم
                </p>
                )}
                {recorded && recorded.tareWeight > 0 && (
                <p className="text-sm text-slate-600 mt-3" role="status">
                    الفاضي المسجل لسيارة {recorded.vehicleNo} في قائمة السيارات: <span className="font-bold text-slate-900">{recorded.tareWeight.toLocaleString()} كجم</span>
                    {tare && tare !== String(recorded.tareWeight)
                        ? ' — لو حفظت بالفاضي اللي كاتبه دلوقتي، القائمة هتثبت عليه كآخر تعديل.'
                        : ' — اتملى لوحده، ولو عدّلته وحفظت هيتثبت على آخر تعديل.'}
                </p>
                )}
                {(duplicateVehicle || duplicateSerial) && (
                    <div role="alert" className="mt-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-md px-4 py-3 text-sm font-medium space-y-1">
                        {duplicateSerial && <p>تنبيه: رقم المسلسل {ticketNo} مستخدم قبل كده في سند سيارة {duplicateSerial.vehicleNo || '-'}.</p>}
                        {duplicateVehicle && <p>تنبيه: رقم السيارة {vehicleNo} موجود قبل كده في سند {duplicateVehicle.ticketNo || '-'}.</p>}
                    </div>
                )}
                <div className="mt-4">
                    <span className="block text-sm font-medium text-slate-600 mb-1">التاريخ</span>
                    <div className="flex items-center gap-1 sm:gap-2">
                        <select aria-label="التاريخ - اليوم" value={day} onChange={e => setDay(e.target.value)} className={`${selectClass} flex-1`}>
                            {Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                                <option key={v} value={v}>{parseInt(v, 10)}</option>
                            ))}
                        </select>
                        <span className="font-bold text-slate-400">/</span>
                        <select aria-label="التاريخ - الشهر" value={month} onChange={e => setMonth(e.target.value)} className={`${selectClass} flex-1`}>
                            {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                                <option key={v} value={v}>{parseInt(v, 10)}</option>
                            ))}
                        </select>
                        <span className="font-bold text-slate-400">/</span>
                        <select aria-label="التاريخ - السنة" value={year} onChange={e => setYear(e.target.value)} className={`${selectClass} flex-1`}>
                            {(() => {
                                const currentYear = new Date().getFullYear();
                                const years = new Set(Array.from({ length: 11 }, (_, i) => currentYear - 5 + i));
                                if (year) years.add(parseInt(year, 10));
                                return [...years].sort((a, b) => a - b).map(y => (
                                    <option key={y} value={y.toString()}>{y}</option>
                                ));
                            })()}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-4 mt-4">
                    {timeRow('وقت الدخول', entryTime, setEntryTime)}
                    {mode === 'net' && timeRow('وقت الخروج', exitTime, setExitTime)}
                </div>
                {error && <p role="alert" className="mt-4 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3">{error}</p>}
                {notice && <p role="status" className="mt-4 text-sm font-medium text-green-800 bg-green-50 border border-green-200 rounded-md px-4 py-3">{notice}</p>}
            </div>
            <div className="sticky bottom-0 z-10 mt-4 bg-slate-100/95 backdrop-blur border-t border-slate-300 pb-safe">
                <div className="flex gap-3 py-3">
                    <button type="button" onClick={onClose} className="min-h-[3.25rem] px-5 text-base font-bold bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">رجوع</button>
                    <button type="button" onClick={() => save(false)} disabled={saving} className="flex-1 min-h-[3.25rem] px-4 text-base font-bold bg-slate-700 text-white rounded-md hover:bg-slate-800 disabled:opacity-50">حفظ وإغلاق</button>
                    <button type="button" onClick={() => save(true)} disabled={saving} className="flex-[2] min-h-[3.25rem] px-4 text-base font-bold bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 disabled:opacity-50">
                        {saving ? 'جاري الحفظ…' : 'حفظ وإضافة اللي بعده'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuickEntry;
