import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import type { SavedVehicle, TicketData, TemplateId, FieldVisibility } from '../piscool/types';
import { DEFAULT_TICKET_DATA, TEMPLATES, DEFAULT_VISIBILITY, PRINT_DATE_TEMPLATE_IDS, TEMPLATE_UNUSED_FIELDS } from '../piscool/constants';
import { todayDateString } from '../piscool/format';
import { normalizeVehicleNo, vehicleList } from '../piscool/vehicles';
import VoiceButton from './VoiceButton';
import TemplateWrapper from './templates/TemplateWrapper';
import GridOverlay from './GridOverlay';
import { EyeIcon, EyeSlashIcon } from './icons';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-xl font-semibold border-b pb-3 mb-4 text-slate-800">{title}</h3>
        {children}
    </div>
);

const InputField = ({ label, name, value, onChange, type = 'text', readOnly = false }: { label: string; name: string; value: string | number; onChange: (e: ChangeEvent<HTMLInputElement>) => void; type?: string; readOnly?: boolean }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <input
            type={type}
            id={name}
            name={name}
            aria-label={label}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
            className={`w-full p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-400 ${readOnly ? 'bg-slate-100 cursor-not-allowed' : ''}`}
        />
    </div>
);


const VisibilityField = ({ label, name, value, onChange, isVisible, onToggleVisibility, type = 'text', readOnly = false, as = 'input', step, listId, hideVisibilityToggle = false, placeholder }: { label: string; name: keyof FieldVisibility; value: string | number; onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void; isVisible: boolean; onToggleVisibility: (name: keyof FieldVisibility) => void; type?: string; readOnly?: boolean; as?: 'input' | 'textarea' | 'datetime-local'; step?: string | number; listId?: string; hideVisibilityToggle?: boolean; placeholder?: string }) => {

    const handleSetNow = () => {
        const d = new Date();
        const pad = (n: number) => n.toString().padStart(2, '0');
        const nowStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        onChange({ target: { name, value: nowStr } } as ChangeEvent<HTMLInputElement>);
    };

    return (
    <div className="flex flex-col">
        <label htmlFor={name} className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <div className="flex items-center gap-2">
            {as === 'textarea' ? (
                <textarea
                    id={name}
                    name={name}
                    aria-label={label}
                    value={value as string}
                    onChange={onChange}
                    rows={3}
                    className="flex-grow p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-400"
                />
            ) : (
                <>
                    <input
                        type={as === 'datetime-local' ? 'datetime-local' : type}
                        id={name}
                        name={name}
                        aria-label={label}
                        value={value}
                        onChange={onChange}
                        readOnly={readOnly}
                        step={step}
                        list={listId}
                        placeholder={placeholder}
                        inputMode={type === 'number' ? 'numeric' : undefined}
                        className={`flex-grow min-w-0 w-full p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-400 ${readOnly ? 'bg-slate-100 cursor-not-allowed' : ''}`}
                    />
                    {as === 'datetime-local' && (
                        <button
                            type="button"
                            onClick={handleSetNow}
                            className="p-1 px-2 text-xs font-bold bg-blue-100 text-blue-800 rounded-md flex-shrink-0 hover:bg-blue-200 border border-blue-300 transition-colors"
                            title="تعيين للوقت الحالي"
                            aria-label={`تعيين ${label} للوقت الحالي`}
                        >
                            الآن 🕒
                        </button>
                    )}
                </>
            )}
            {!hideVisibilityToggle && (
            <button
                type="button"
                onClick={() => onToggleVisibility(name)}
                className="p-1 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
                title={isVisible ? 'إخفاء الحقل' : 'إظهار الحقل'} aria-label={`${isVisible ? 'إخفاء' : 'إظهار'} حقل ${label}`}
            >
                {isVisible ? <EyeIcon className="w-5 h-5" /> : <EyeSlashIcon className="w-5 h-5" />}
            </button>
            )}
        </div>
    </div>
    );
};

const SplitDateTimeField = ({ label, name, value, onChange, isVisible, onToggleVisibility, hideVisibilityToggle = false }: {
    label: string;
    name: keyof FieldVisibility;
    value: string;
    onChange: (e: { target: { name: string; value: string; type?: string } }) => void;
    isVisible: boolean;
    onToggleVisibility: (name: keyof FieldVisibility) => void;
    hideVisibilityToggle?: boolean;
}) => {

    // Parse the value "YYYY-MM-DDTHH:mm:ss"
    const parseValue = (val: string) => {
        if (!val) return { day: '', month: '', year: '', h12: '', m: '', s: '', ampm: 'AM' as 'AM'|'PM' };

        try {
           const [datePart, timePart] = val.split('T');
           const [year = '', month = '', day = ''] = (datePart || '').split('-');
           let h12 = '12';
           let m = '00';
           let s = '00';
           let ampm: 'AM'|'PM' = 'AM';

           if (timePart) {
               const parts = timePart.split(':');
               const h24 = parseInt(parts[0] || '0', 10);
               m = (parts[1] || '00').padStart(2, '0');
               s = (parts[2] || '00').padStart(2, '0');

               ampm = h24 >= 12 ? 'PM' : 'AM';
               let h = h24 % 12;
               if (h === 0) h = 12;
               h12 = h.toString().padStart(2, '0');
           }

           return { day, month, year, h12, m, s, ampm };
        } catch(e) {
           return { day: '', month: '', year: '', h12: '', m: '', s: '', ampm: 'AM' as 'AM'|'PM' };
        }
    };

    // Parts picked before the date is complete are kept here, so picking
    // the hour or the day first does not lose the rest.
    const [pending, setPending] = useState({ day: '', month: '', year: '', h12: '', m: '', s: '', ampm: 'AM' as 'AM'|'PM' });
    const parsed = value ? parseValue(value as string) : pending;

    const updateCombined = (newParts: Partial<ReturnType<typeof parseValue>>) => {
        const p = { ...parsed, ...newParts };
        if (!p.day || !p.month || !p.year) {
            setPending(p);
            onChange({ target: { name, value: '', type: 'text' } });
            return;
        }
        // Clamp the day to the picked month (e.g. 31 in February -> 28/29).
        const daysInMonth = new Date(parseInt(p.year, 10), parseInt(p.month, 10), 0).getDate();
        const dayStr = Math.min(parseInt(p.day, 10), daysInMonth).toString().padStart(2, '0');
        const date = `${p.year}-${p.month}-${dayStr}`;

        let h24 = parseInt(p.h12 || '0', 10);
        if (p.ampm === 'PM' && h24 !== 12) h24 += 12;
        if (p.ampm === 'AM' && h24 === 12) h24 = 0;

        const hStr = h24.toString().padStart(2, '0');
        const mStr = (p.m || '0').toString().padStart(2, '0');
        const sStr = (p.s || '0').toString().padStart(2, '0');

        onChange({ target: { name, value: `${date}T${hStr}:${mStr}:${sStr}`, type: 'text' } });
    };

    const handleSetNow = () => {
        const d = new Date();
        const pad = (n: number) => n.toString().padStart(2, '0');
        const nowStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        onChange({ target: { name, value: nowStr, type: 'text' } });
    };

    // Cars follow each other by two or three minutes, so the next ticket's
    // time is one tap instead of picking the minute from the list again.
    const handleAddMinutes = (minutes: number) => {
        if (!value) return;
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return;
        d.setMinutes(d.getMinutes() + minutes);
        const pad = (n: number) => n.toString().padStart(2, '0');
        const nextStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        onChange({ target: { name, value: nextStr, type: 'text' } });
    };

    // Render HTML
    return (
    <div className="flex flex-col">
        <label htmlFor={name} className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <div className="flex items-center gap-1 sm:gap-2 flex-wrap sm:flex-nowrap">
            {/* Date: fixed lists (day / month / year), no manual typing.
                A native date input still asks for typed digits on some
                phones, so the date is picked from lists like the time. */}
            <div className="flex items-center gap-1 sm:gap-2 w-full sm:w-auto">
                <select
                    id={name}
                    aria-label={`${label} - اليوم`}
                    title="يوم"
                    value={parsed.day}
                    onChange={e => updateCombined({ day: e.target.value })}
                    className="flex-1 sm:flex-none min-w-[3.75rem] sm:w-[4.5rem] min-h-[2.75rem] px-1 py-1.5 sm:p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base sm:text-sm"
                >
                    <option value="">يوم</option>
                    {Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                        <option key={v} value={v}>{parseInt(v, 10)}</option>
                    ))}
                </select>
                <span className="font-bold text-slate-400">/</span>
                <select
                    aria-label={`${label} - الشهر`}
                    title="شهر"
                    value={parsed.month}
                    onChange={e => updateCombined({ month: e.target.value })}
                    className="flex-1 sm:flex-none min-w-[3.75rem] sm:w-[4.5rem] min-h-[2.75rem] px-1 py-1.5 sm:p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base sm:text-sm"
                >
                    <option value="">شهر</option>
                    {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                        <option key={v} value={v}>{parseInt(v, 10)}</option>
                    ))}
                </select>
                <span className="font-bold text-slate-400">/</span>
                <select
                    aria-label={`${label} - السنة`}
                    title="سنة"
                    value={parsed.year}
                    onChange={e => updateCombined({ year: e.target.value })}
                    className="flex-1 sm:flex-none min-w-[5rem] sm:w-[5.5rem] min-h-[2.75rem] px-1 py-1.5 sm:p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base sm:text-sm"
                >
                    <option value="">سنة</option>
                    {(() => {
                        const currentYear = new Date().getFullYear();
                        const years = new Set(Array.from({ length: 11 }, (_, i) => currentYear - 5 + i));
                        if (parsed.year) years.add(parseInt(parsed.year, 10));
                        return [...years].sort((a, b) => a - b).map(y => (
                            <option key={y} value={y.toString()}>{y}</option>
                        ));
                    })()}
                </select>
            </div>
            {/* AM/PM */}
            <select
                aria-label={`${label} - صباحًا أو مساءً`}
                value={parsed.ampm}
                onChange={e => updateCombined({ ampm: e.target.value as 'AM'|'PM' })}
                className="p-1.5 sm:p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center flex-1 sm:flex-none min-w-[3rem]"
            >
                <option value="AM">ص</option>
                <option value="PM">م</option>
            </select>
            {/* Hour: fixed list 1-12 */}
            <select
                aria-label={`${label} - الساعة`}
                value={parsed.h12}
                onChange={e => updateCombined({ h12: e.target.value })}
                title="ساعة"
                className="px-1 py-1.5 sm:p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-sm sm:text-base flex-1 sm:flex-none min-w-[3.25rem] sm:w-[4.5rem]"
            >
                <option value="">ساعة</option>
                {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                    <option key={v} value={v}>{parseInt(v, 10)}</option>
                ))}
            </select>
            <span className="font-bold text-slate-400">:</span>
            {/* Minute: fixed list 00-59 */}
            <select
                aria-label={`${label} - الدقيقة`}
                value={parsed.m}
                onChange={e => updateCombined({ m: e.target.value })}
                title="دقيقة"
                className="px-1 py-1.5 sm:p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-sm sm:text-base flex-1 sm:flex-none min-w-[3.25rem] sm:w-[4.5rem]"
            >
                <option value="">دقيقة</option>
                {Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0')).map(v => (
                    <option key={v} value={v}>{v}</option>
                ))}
            </select>
            <span className="font-bold text-slate-400">:</span>
            {/* Second: fixed list 00-59 */}
            <select
                aria-label={`${label} - الثانية`}
                value={parsed.s}
                onChange={e => updateCombined({ s: e.target.value })}
                title="ثانية"
                className="px-1 py-1.5 sm:p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-sm sm:text-base flex-1 sm:flex-none min-w-[3.25rem] sm:w-[4.5rem]"
            >
                <option value="">ثانية</option>
                {Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0')).map(v => (
                    <option key={v} value={v}>{v}</option>
                ))}
            </select>

            <button
                type="button"
                onClick={handleSetNow}
                className="p-1.5 sm:p-2 px-2 sm:px-3 text-xs sm:text-sm font-bold bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 border border-blue-300 transition-colors"
                title="تعيين للوقت الحالي"
                aria-label={`تعيين ${label} للوقت الحالي`}
            >
                الآن 🕒
            </button>
            {!hideVisibilityToggle && (
            <button
                type="button"
                onClick={() => onToggleVisibility(name)}
                className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-600 transition-colors"
                title={isVisible ? 'إخفاء الحقل' : 'إظهار الحقل'}
                aria-label={`${isVisible ? 'إخفاء' : 'إظهار'} حقل ${label}`}
            >
                {isVisible ? <EyeIcon className="w-5 h-5" /> : <EyeSlashIcon className="w-5 h-5" />}
            </button>
            )}
        </div>
        <div className="flex items-center gap-2 mt-2">
            <button
                type="button"
                onClick={() => handleAddMinutes(2)}
                disabled={!value}
                className="flex-1 sm:flex-none min-h-[2.75rem] px-4 text-sm font-bold bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 border border-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={`زوّد ${label} دقيقتين`}
            >
                +2 دقيقة
            </button>
            <button
                type="button"
                onClick={() => handleAddMinutes(3)}
                disabled={!value}
                className="flex-1 sm:flex-none min-h-[2.75rem] px-4 text-sm font-bold bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 border border-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={`زوّد ${label} ثلاث دقائق`}
            >
                +3 دقايق
            </button>
        </div>
    </div>
    );
};

// Date-only field (تاريخ الطباعة): day / month / year from fixed lists,
// like the date part of SplitDateTimeField, no manual typing. The value
// is "YYYY-MM-DD"; parts picked before the date is complete are kept in
// `pending` so picking the day first does not lose the rest.
const SplitDateField = ({ label, name, value, onChange, isVisible, onToggleVisibility }: {
    label: string;
    name: keyof FieldVisibility;
    value: string;
    onChange: (e: { target: { name: string; value: string; type?: string } }) => void;
    isVisible: boolean;
    onToggleVisibility: (name: keyof FieldVisibility) => void;
}) => {
    const parseValue = (val: string) => {
        const [year = '', month = '', day = ''] = (val || '').split('T')[0]?.split('-') ?? [];
        return { day, month, year };
    };

    const [pending, setPending] = useState({ day: '', month: '', year: '' });
    const parsed = value ? parseValue(value) : pending;

    const updateCombined = (newParts: Partial<ReturnType<typeof parseValue>>) => {
        const p = { ...parsed, ...newParts };
        if (!p.day || !p.month || !p.year) {
            setPending(p);
            onChange({ target: { name, value: '', type: 'text' } });
            return;
        }
        // Clamp the day to the picked month (e.g. 31 in February -> 28/29).
        const daysInMonth = new Date(parseInt(p.year, 10), parseInt(p.month, 10), 0).getDate();
        const dayStr = Math.min(parseInt(p.day, 10), daysInMonth).toString().padStart(2, '0');
        onChange({ target: { name, value: `${p.year}-${p.month}-${dayStr}`, type: 'text' } });
    };

    const selectClass = "flex-1 sm:flex-none min-h-[2.75rem] px-1 py-1.5 sm:p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base sm:text-sm";

    return (
    <div className="flex flex-col">
        <label htmlFor={name} className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <div className="flex items-center gap-1 sm:gap-2 flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-1 sm:gap-2 w-full sm:w-auto">
                <select
                    id={name}
                    aria-label={`${label} - اليوم`}
                    title="يوم"
                    value={parsed.day}
                    onChange={e => updateCombined({ day: e.target.value })}
                    className={`${selectClass} min-w-[3.75rem] sm:w-[4.5rem]`}
                >
                    <option value="">يوم</option>
                    {Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                        <option key={v} value={v}>{parseInt(v, 10)}</option>
                    ))}
                </select>
                <span className="font-bold text-slate-400">/</span>
                <select
                    aria-label={`${label} - الشهر`}
                    title="شهر"
                    value={parsed.month}
                    onChange={e => updateCombined({ month: e.target.value })}
                    className={`${selectClass} min-w-[3.75rem] sm:w-[4.5rem]`}
                >
                    <option value="">شهر</option>
                    {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                        <option key={v} value={v}>{parseInt(v, 10)}</option>
                    ))}
                </select>
                <span className="font-bold text-slate-400">/</span>
                <select
                    aria-label={`${label} - السنة`}
                    title="سنة"
                    value={parsed.year}
                    onChange={e => updateCombined({ year: e.target.value })}
                    className={`${selectClass} min-w-[5rem] sm:w-[5.5rem]`}
                >
                    <option value="">سنة</option>
                    {(() => {
                        const currentYear = new Date().getFullYear();
                        const years = new Set(Array.from({ length: 11 }, (_, i) => currentYear - 5 + i));
                        if (parsed.year) years.add(parseInt(parsed.year, 10));
                        return [...years].sort((a, b) => a - b).map(y => (
                            <option key={y} value={y.toString()}>{y}</option>
                        ));
                    })()}
                </select>
            </div>
            <button
                type="button"
                onClick={() => onChange({ target: { name, value: todayDateString(), type: 'text' } })}
                className="p-1.5 sm:p-2 px-2 sm:px-3 text-xs sm:text-sm font-bold bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 border border-blue-300 transition-colors"
                title="تعيين لتاريخ اليوم"
                aria-label={`تعيين ${label} لتاريخ اليوم`}
            >
                اليوم 🕒
            </button>
            <button
                type="button"
                onClick={() => onToggleVisibility(name)}
                className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-600 transition-colors"
                title={isVisible ? 'إخفاء الحقل' : 'إظهار الحقل'}
                aria-label={`${isVisible ? 'إخفاء' : 'إظهار'} حقل ${label}`}
            >
                {isVisible ? <EyeIcon className="w-5 h-5" /> : <EyeSlashIcon className="w-5 h-5" />}
            </button>
        </div>
    </div>
    );
};

interface TicketEditorProps {
  initialData: TicketData | null;
  // Converting an empty ticket to net: show only two fields — the net
  // value and the exit date/time. Everything else on the ticket stays
  // as saved, and the second weighing is computed (الفاضي + الصافي).
  convertToNet?: boolean;
  onSave: (data: TicketData) => void;
  onCancel: () => void;
  // Other tickets of the same entity, for the duplicate vehicle/serial
  // warning. Autosave persists edits while typing (debounced), so work
  // is not lost if the page closes mid-entry.
  existingTickets?: TicketData[];
  // قائمة أرقام السيارات: recorded tare per vehicle, stuck to last edit.
  savedVehicles?: SavedVehicle[];
  onAutoSave?: (data: TicketData) => Promise<void>;
}

const normalizeDigits = (value: string) =>
    value
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .replace(/[\s-]/g, '')
        .toLowerCase();

const TicketEditor = ({ initialData, convertToNet = false, onSave, onCancel, existingTickets = [], savedVehicles = [], onAutoSave }: TicketEditorProps) => {
    // Focused conversion screen (two fields only) until the owner asks
    // for the rest of the ticket's data.
    const [converting, setConverting] = useState(convertToNet);
    const [convertError, setConvertError] = useState('');
    const [ticketData, setTicketData] = useState<TicketData>(
        initialData
        // A ticket saved before the print-date field existed opens with
        // today, which is what its templates always printed. The إجمالي
        // opens as الفارغ + الصافي whenever both are set, so the field,
        // the preview, and the export always agree.
        ? { ...initialData, grossWeight: initialData.tareWeight > 0 && initialData.netWeight > 0 ? initialData.tareWeight + initialData.netWeight : initialData.grossWeight, printDate: initialData.printDate || todayDateString(), fieldVisibility: { ...DEFAULT_VISIBILITY, ...initialData.fieldVisibility } }
        : { ...DEFAULT_TICKET_DATA, id: crypto.randomUUID(), printDate: todayDateString(), fieldVisibility: { ...DEFAULT_VISIBILITY } }
    );
    const [showGrid, setShowGrid] = useState(false);
    // The preview is laid out 800px wide; on a phone it scales down to fit
    // the screen instead of scrolling sideways. Pinching (or the zoom
    // buttons) overrides the fit until «ملاءمة العرض» is tapped.
    const previewContainerRef = useRef<HTMLDivElement>(null);
    const previewContentRef = useRef<HTMLDivElement>(null);
    const [fitScale, setFitScale] = useState(1);
    const [contentHeight, setContentHeight] = useState(0);
    const [manualScale, setManualScale] = useState<number | null>(null);
    const scale = manualScale ?? fitScale;

    // Autosave while typing: after the first edit, every change is saved
    // (debounced) without closing the editor. Opening a ticket — or a
    // fresh copy — saves nothing until something actually changes.
    const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    const firstRenderRef = useRef(true);
    useEffect(() => {
        if (firstRenderRef.current) {
            firstRenderRef.current = false;
            return;
        }
        if (!onAutoSave) return;
        // Converting to net saves nothing until both conversion fields
        // are filled, so closing mid-conversion leaves the ticket فاضي.
        if (converting && (ticketData.netWeight <= 0 || !ticketData.exitDate)) {
            setAutoSaveStatus('idle');
            return;
        }
        setAutoSaveStatus('saving');
        const timer = setTimeout(() => {
            onAutoSave(ticketData)
                .then(() => setAutoSaveStatus('saved'))
                .catch(() => setAutoSaveStatus('error'));
        }, 800);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ticketData]);

    useEffect(() => {
        const container = previewContainerRef.current;
        const content = previewContentRef.current;
        if (!container || !content) return;
        const measure = () => {
            const width = container.clientWidth;
            if (width > 0) setFitScale(Math.min(1, width / 800));
            setContentHeight(content.offsetHeight);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(container);
        observer.observe(content);
        return () => observer.disconnect();
    }, []);

    // Pinch to zoom effect
    useEffect(() => {
        const el = document.getElementById('preview-scaler-container');
        if (!el) return;
        let startDist = 0;
        let initialScale = scale;

        const onTouchStart = (e: TouchEvent) => {
            const t0 = e.touches[0];
            const t1 = e.touches[1];
            if (e.touches.length === 2 && t0 && t1) {
                e.preventDefault();
                startDist = Math.hypot(
                    t0.pageX - t1.pageX,
                    t0.pageY - t1.pageY
                );
                initialScale = scale;
            }
        };

        const onTouchMove = (e: TouchEvent) => {
            const t0 = e.touches[0];
            const t1 = e.touches[1];
            if (e.touches.length === 2 && startDist > 0 && t0 && t1) {
                e.preventDefault();
                const dist = Math.hypot(
                    t0.pageX - t1.pageX,
                    t0.pageY - t1.pageY
                );
                const zoomObj = dist / startDist;
                let newScale = initialScale * zoomObj;
                if (newScale < 0.2) newScale = 0.2;
                if (newScale > 3) newScale = 3;
                setManualScale(newScale);
            }
        };

        const onTouchEnd = () => { startDist = 0; };

        // We use native DOM events because passive: false is required to prevent default pinch-zoom
        el.addEventListener('touchstart', onTouchStart, { passive: false });
        el.addEventListener('touchmove', onTouchMove, { passive: false });
        el.addEventListener('touchend', onTouchEnd);

        return () => {
            el.removeEventListener('touchstart', onTouchStart);
            el.removeEventListener('touchmove', onTouchMove);
            el.removeEventListener('touchend', onTouchEnd);
        };
    }, [scale]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target as HTMLInputElement;
        // Editing either conversion field clears its warning; saving
        // again re-checks both fields.
        if (converting) setConvertError('');

        // The second weighing (الإجمالي) is always the empty weight plus
        // the net: writing the فارغ and the صافي determines the إجمالي
        // automatically, in either order. Editing the إجمالي directly
        // instead derives the صافي from it.
        if (['grossWeight', 'tareWeight', 'netWeight'].includes(name)) {
            const numValue = parseFloat(value) || 0;
            setTicketData(prevData => {
                const updatedData = { ...prevData, [name]: numValue };

                if (name === 'grossWeight') {
                    updatedData.netWeight = numValue - updatedData.tareWeight;
                } else if (name === 'tareWeight') {
                    updatedData.grossWeight = numValue + updatedData.netWeight;
                } else if (name === 'netWeight') {
                    updatedData.grossWeight = updatedData.tareWeight + numValue;
                }

                return updatedData;
            });
        } else if (name === 'vehicleNo') {
            // Typing a vehicle from قائمة أرقام السيارات fills its
            // recorded tare (last edit) when the tare is still empty;
            // a tare already written is never overwritten.
            const recorded = vehicleList(
                existingTickets.filter(t => t.id !== ticketData.id),
                savedVehicles,
            ).find(v => normalizeVehicleNo(v.vehicleNo) === normalizeVehicleNo(value.trim()));
            setTicketData(prev => {
                const next = { ...prev, vehicleNo: value };
                if (recorded && recorded.tareWeight > 0 && prev.tareWeight <= 0) {
                    next.tareWeight = recorded.tareWeight;
                    next.grossWeight = recorded.tareWeight + prev.netWeight;
                }
                return next;
            });
        } else {
            // Handle all other fields normally
            setTicketData(prev => ({
                ...prev,
                [name]: type === 'number' ? parseFloat(value) || 0 : value,
            }));
        }
    };

    const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setTicketData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleTemplateChange = (templateId: TemplateId) => {
        setTicketData(prev => ({ ...prev, template: templateId }));
    };

    const handleVisibilityChange = (field: keyof FieldVisibility) => {
        setTicketData(prev => ({
            ...prev,
            fieldVisibility: {
                ...DEFAULT_VISIBILITY,
                ...prev.fieldVisibility,
                [field]: !prev.fieldVisibility?.[field],
            },
        }));
    };

    // One-tap modes, per the owner's rule. فاضي shows only the first
    // (empty) weighing value with its date and time; the second weighing,
    // net, and exit values are hidden and their labels stay fixed. صافي
    // shows the first weighing, the second weighing, the net, and both
    // dates and times. Only these five values change; every other field's
    // visibility is left as it is.
    const applyMode = (mode: 'empty' | 'net') => {
        // Converting from فاضي to صافي shows only two fields — قيمة
        // الصافي and وقت وتاريخ الخروج — on the focused screen, the
        // same as the «تحويل لصافي» button in the list. «تعديل باقي
        // بيانات السند» there returns to the full editor.
        const wasEmpty = ticketData.fieldVisibility?.netWeight === false;
        if (mode === 'net' && wasEmpty) {
            const now = new Date();
            const pad = (n: number) => n.toString().padStart(2, '0');
            const nowStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
            setTicketData(prev => ({
                ...prev,
                exitDate: prev.exitDate || nowStr,
                fieldVisibility: {
                    ...DEFAULT_VISIBILITY,
                    ...prev.fieldVisibility,
                    tareWeight: true,
                    entryDate: true,
                    grossWeight: true,
                    netWeight: true,
                    exitDate: true,
                },
            }));
            setConvertError('');
            setConverting(true);
            return;
        }
        setTicketData(prev => ({
            ...prev,
            fieldVisibility: {
                ...DEFAULT_VISIBILITY,
                ...prev.fieldVisibility,
                tareWeight: true,
                entryDate: true,
                grossWeight: mode === 'net',
                netWeight: mode === 'net',
                exitDate: mode === 'net',
            },
        }));
    };

    const vis = { ...DEFAULT_VISIBILITY, ...ticketData.fieldVisibility };
    // Same rule as the list sections: net hidden = فاضي, net shown = صافي.
    const isEmptyMode = !vis.netWeight;
    const isNetMode = vis.netWeight;

    // Fields the selected template never prints are not shown in the
    // editor either (like the print date); their values stay saved.
    const unusedFields = TEMPLATE_UNUSED_FIELDS[ticketData.template] ?? [];
    const fieldUsed = (field: keyof FieldVisibility) => !unusedFields.includes(field);

    // Duplicate warning (never a block — the same car can legitimately
    // come again): another ticket in this entity with the same vehicle
    // number or the same serial.
    const others = existingTickets.filter(t => t.id !== ticketData.id);
    const vehicleKey = normalizeDigits(ticketData.vehicleNo.trim());
    const serialKey = normalizeDigits(ticketData.ticketNo.trim());
    const duplicateVehicle = vehicleKey
        ? others.find(t => normalizeDigits(t.vehicleNo.trim()) === vehicleKey)
        : undefined;
    const duplicateSerial = serialKey
        ? others.find(t => normalizeDigits(t.ticketNo.trim()) === serialKey)
        : undefined;

    // قائمة أرقام السيارات: pick instead of typing. Picking fills the
    // vehicle number and its recorded tare (الفاضي على آخر تعديل), and,
    // when still empty, the customer / trailer / type that usually come
    // with that car. Editing the tare afterwards and saving re-stamps
    // the list to the new value.
    const vehicles = vehicleList(others, savedVehicles);
    const frequent = vehicles.slice(0, 12);
    const pickVehicle = (vehicleNo: string) => {
        const picked = vehicles.find(v => v.vehicleNo === vehicleNo);
        if (!picked) return;
        setTicketData(prev => ({
            ...prev,
            vehicleNo: picked.vehicleNo,
            tareWeight: picked.tareWeight > 0 ? picked.tareWeight : prev.tareWeight,
            grossWeight: picked.tareWeight > 0
                ? picked.tareWeight + prev.netWeight
                : prev.grossWeight,
            customerName: prev.customerName || picked.customerName,
            trailerNo: prev.trailerNo || picked.trailerNo,
            vehicleType: picked.vehicleType || prev.vehicleType,
        }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (converting && ticketData.netWeight <= 0) {
            setConvertError('اكتب قيمة الصافي الأول.');
            return;
        }
        if (converting && !ticketData.exitDate) {
            setConvertError('اختار وقت وتاريخ الخروج.');
            return;
        }
        setConvertError('');
        onSave(ticketData);
    };

    const previewSheet = (
        <div className="relative bg-slate-100 p-2 sm:p-4 rounded-lg shadow-inner mt-4 border border-slate-300 overflow-hidden">
            <GridOverlay isVisible={showGrid} />
            <div
                id="preview-scaler-container"
                ref={previewContainerRef}
                className="overflow-x-auto w-full"
                dir="rtl"
            >
                <div
                    ref={previewContentRef}
                    className="ticket-sheet w-[800px] transform origin-top-right"
                    style={{
                        transform: `scale(${scale})`,
                        // The transform does not change layout
                        // height; pull the following content up
                        // by the scaled-away part.
                        marginBottom: contentHeight ? -contentHeight * (1 - scale) : undefined,
                    }}
                >
                    <TemplateWrapper data={ticketData} templateId={ticketData.template} />
                </div>
            </div>
        </div>
    );

    const saveBar = (
        <div className="sticky bottom-0 z-10 mt-8 bg-slate-100/95 backdrop-blur border-t border-slate-300 pb-safe">
            {convertError && (
                <p role="alert" className="text-sm font-bold text-red-700 pt-2">{convertError}</p>
            )}
            <p role="status" className="text-sm text-slate-600 pt-2">
                {autoSaveStatus === 'saving' && 'جاري الحفظ التلقائي…'}
                {autoSaveStatus === 'saved' && 'اتحفظ تلقائيًا أثناء الكتابة.'}
                {autoSaveStatus === 'error' && `تعذّر الحفظ التلقائي، دوس «${converting ? 'حفظ الصافي' : 'حفظ السند'}».`}
                {autoSaveStatus === 'idle' && (converting
                    ? 'السند يفضل فاضي لحد ما تكتب قيمة الصافي ووقت وتاريخ الخروج.'
                    : 'الحفظ التلقائي شغال أثناء الكتابة.')}
            </p>
            <div className="flex gap-3 py-3">
                <button type="button" onClick={onCancel} className="flex-1 sm:flex-none min-h-[3.25rem] px-8 text-base font-bold bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300 transition-colors">
                    {autoSaveStatus === 'saved' || autoSaveStatus === 'saving' ? 'إغلاق' : 'إلغاء'}
                </button>
                <button type="submit" className="flex-[2] sm:flex-none min-h-[3.25rem] px-8 text-base font-bold bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 transition-colors">
                    {converting ? 'حفظ الصافي' : 'حفظ السند'}
                </button>
            </div>
        </div>
    );

    // Converting فاضي to صافي: only two fields show — قيمة الصافي and
    // وقت وتاريخ الخروج. The rest of the ticket stays as saved (shown
    // as plain text and in the preview, not as fields), and the second
    // weighing is computed from الفاضي + الصافي.
    if (converting) {
        return (
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <Section title={`تحويل سند ${ticketData.ticketNo || ''} لصافي`}>
                            <p className="text-base text-slate-700 mb-4">
                                رقم السيارة: <span className="font-bold">{ticketData.vehicleNo || '-'}</span>
                                {' · '}الوزن الفاضي: <span className="font-bold">{ticketData.tareWeight.toLocaleString()} كجم</span>
                            </p>
                            <div className="space-y-5">
                                <VisibilityField
                                    label="قيمة الصافي (كجم)"
                                    name="netWeight"
                                    value={ticketData.netWeight || ''}
                                    onChange={handleChange}
                                    type="number"
                                    placeholder="اكتب قيمة الصافي"
                                    isVisible={true}
                                    onToggleVisibility={handleVisibilityChange}
                                    hideVisibilityToggle
                                />
                                <VoiceButton
                                    label="قول قيمة الصافي بالصوت"
                                    hint="قول زي: «صافي ألف» أو «1000» وهتتكتب لوحدها."
                                    onEntry={(entry) => {
                                        const value = entry.netWeight ?? entry.numbers[0];
                                        if (value && value > 0) {
                                            setConvertError('');
                                            setTicketData(prev => ({
                                                ...prev,
                                                netWeight: value,
                                                grossWeight: prev.tareWeight + value,
                                            }));
                                        }
                                    }}
                                />
                                <SplitDateTimeField
                                    label="وقت وتاريخ الخروج"
                                    name="exitDate"
                                    value={ticketData.exitDate}
                                    onChange={handleChange as (e: { target: { name: string; value: string; type?: string } }) => void}
                                    isVisible={true}
                                    onToggleVisibility={handleVisibilityChange}
                                    hideVisibilityToggle
                                />
                            </div>
                            <p className="text-sm text-slate-600 mt-4">
                                الوزن الثاني (إجمالي) بيتحسب لوحده: الفاضي + الصافي
                                {ticketData.netWeight > 0 && (
                                    <> = <span className="font-bold text-slate-800">{(ticketData.tareWeight + ticketData.netWeight).toLocaleString()} كجم</span></>
                                )}
                                .
                            </p>
                            <button
                                type="button"
                                onClick={() => { setConvertError(''); setConverting(false); }}
                                className="mt-4 min-h-[2.75rem] px-4 text-sm font-bold bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 border border-slate-300 transition-colors"
                            >
                                تعديل باقي بيانات السند
                            </button>
                        </Section>
                    </div>
                    <div className="lg:col-span-2">
                        <div className="lg:sticky lg:top-8">
                            <Section title="معاينة السند">
                                {previewSheet}
                            </Section>
                        </div>
                    </div>
                </div>
                {saveBar}
            </form>
        );
    }

    return (
        <form onSubmit={handleSubmit}>
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md mb-6">
                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => applyMode('empty')}
                        aria-pressed={isEmptyMode}
                        className={`min-h-[3.5rem] px-4 rounded-md border-2 text-lg font-bold transition-colors ${isEmptyMode ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400'}`}
                    >
                        فاضي
                    </button>
                    <button
                        type="button"
                        onClick={() => applyMode('net')}
                        aria-pressed={isNetMode}
                        className={`min-h-[3.5rem] px-4 rounded-md border-2 text-lg font-bold transition-colors ${isNetMode ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400'}`}
                    >
                        صافي
                    </button>
                </div>
                <p className="text-sm text-slate-600 mt-3">
                    فاضي: قيمة الوزن الفاضي ووقته وتاريخه بس، وحقول الوزنة التانية والصافي والخروج بتختفي من شاشة الإدخال. ولما تحوّل لصافي بيظهر حقلين بس: قيمة الصافي ووقت وتاريخ الخروج، والوزنة التانية بتتحسب لوحدها (الفاضي + الصافي). العناوين ثابتة في السند، اللي بيظهر ويختفي هو القيم.
                </p>
                {(duplicateVehicle || duplicateSerial) && (
                    <div role="alert" className="mt-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-md px-4 py-3 text-sm font-medium space-y-1">
                        {duplicateSerial && (
                            <p>تنبيه: رقم المسلسل {ticketData.ticketNo} مستخدم قبل كده في سند سيارة {duplicateSerial.vehicleNo || '-'}.</p>
                        )}
                        {duplicateVehicle && (
                            <p>تنبيه: رقم السيارة {ticketData.vehicleNo} موجود قبل كده في سند {duplicateVehicle.ticketNo || '-'}.</p>
                        )}
                    </div>
                )}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <Section title="بيانات السند">
                        <div className="grid grid-cols-1 gap-4">
                            <InputField label="اسم الجهة" name="entityName" value={ticketData.entityName} onChange={handleChange} />
                            <VisibilityField label="اسم الميزان" name="weighbridgeName" value={ticketData.weighbridgeName} onChange={handleChange} isVisible={ticketData.fieldVisibility?.weighbridgeName ?? true} onToggleVisibility={handleVisibilityChange} />
                            <VisibilityField label="اسم الشركة" name="companyName" value={ticketData.companyName} onChange={handleChange} isVisible={ticketData.fieldVisibility?.companyName ?? true} onToggleVisibility={handleVisibilityChange} />
                            <VisibilityField label="رقم السند" name="ticketNo" value={ticketData.ticketNo} onChange={handleChange} isVisible={ticketData.fieldVisibility?.ticketNo ?? true} onToggleVisibility={handleVisibilityChange} />
                        </div>
                    </Section>

                    <Section title="بيانات السيارة والعميل">
                        <div className="space-y-4">
                           <VoiceButton
                               label="إدخال بالصوت — قول رقم العربية والوزن"
                               hint="قول زي: «عربية 2435 فاضي 3860» وهيتكتبوا لوحدهم، ولو قلت صافي كمان هيتكتب والإجمالي يتحسب."
                               onEntry={(entry) => {
                                   setTicketData(prev => {
                                       const next = { ...prev };
                                       if (entry.vehicleNo) next.vehicleNo = entry.vehicleNo;
                                       if (entry.tareWeight && entry.tareWeight > 0) {
                                           next.tareWeight = entry.tareWeight;
                                       } else if (entry.vehicleNo && prev.tareWeight <= 0) {
                                           const known = vehicles.find(v => normalizeVehicleNo(v.vehicleNo) === normalizeVehicleNo(entry.vehicleNo ?? ''));
                                           if (known && known.tareWeight > 0) next.tareWeight = known.tareWeight;
                                       }
                                       if (entry.netWeight && entry.netWeight > 0) next.netWeight = entry.netWeight;
                                       if (entry.grossWeight && entry.grossWeight > 0 && !entry.netWeight) {
                                           next.netWeight = entry.grossWeight - next.tareWeight;
                                       }
                                       next.grossWeight = next.tareWeight + next.netWeight;
                                       return next;
                                   });
                               }}
                           />
                           {frequent.length > 0 && (
                           <div>
                               <label htmlFor="frequentVehicle" className="block text-sm font-medium text-slate-600 mb-1">قائمة أرقام السيارات — اختار العربية والفاضي المسجل لها هيتملى</label>
                               <select
                                   id="frequentVehicle"
                                   aria-label="قائمة أرقام السيارات"
                                   value=""
                                   onChange={e => pickVehicle(e.target.value)}
                                   className="w-full min-h-[2.75rem] p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                               >
                                   <option value="">اختار عربية…</option>
                                   {frequent.map(v => (
                                       <option key={v.vehicleNo} value={v.vehicleNo}>
                                           {v.vehicleNo}{v.tareWeight > 0 ? ` · فاضي ${v.tareWeight.toLocaleString()} كجم` : ''}{v.customerName ? ` · ${v.customerName}` : ''} ({v.count} {v.count === 1 ? 'مرة' : 'مرات'})
                                       </option>
                                   ))}
                               </select>
                               <datalist id="frequent-vehicles">
                                   {vehicles.map(v => <option key={v.vehicleNo} value={v.vehicleNo} />)}
                               </datalist>
                           </div>
                           )}
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <VisibilityField label="رقم السيارة" name="vehicleNo" value={ticketData.vehicleNo} onChange={handleChange} isVisible={ticketData.fieldVisibility?.vehicleNo ?? true} onToggleVisibility={handleVisibilityChange} listId="frequent-vehicles" />
                             <VisibilityField label="رقم المقطورة" name="trailerNo" value={ticketData.trailerNo} onChange={handleChange} isVisible={ticketData.fieldVisibility?.trailerNo ?? true} onToggleVisibility={handleVisibilityChange} />
                             <VisibilityField label="نوع السيارة" name="vehicleType" value={ticketData.vehicleType} onChange={handleChange} isVisible={ticketData.fieldVisibility?.vehicleType ?? true} onToggleVisibility={handleVisibilityChange} />
                             {fieldUsed('driverName') && (
                             <VisibilityField label="اسم السائق" name="driverName" value={ticketData.driverName} onChange={handleChange} isVisible={ticketData.fieldVisibility?.driverName ?? true} onToggleVisibility={handleVisibilityChange} />
                             )}
                           </div>
                           <VisibilityField label="اسم العميل / المورد" name="customerName" value={ticketData.customerName} onChange={handleChange} isVisible={ticketData.fieldVisibility?.customerName ?? true} onToggleVisibility={handleVisibilityChange} />
                           {fieldUsed('item') && (
                           <VisibilityField label="الصنف / الحمولة" name="item" value={ticketData.item} onChange={handleChange} isVisible={ticketData.fieldVisibility?.item ?? true} onToggleVisibility={handleVisibilityChange} />
                           )}
                        </div>
                    </Section>

                    <Section title="الوزن والتوقيتات">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className={isEmptyMode ? 'md:col-span-2' : undefined}>
                                <VisibilityField
                                    label="الوزن الاول فارغ (كجم)"
                                    name="tareWeight"
                                    value={ticketData.tareWeight}
                                    onChange={handleChange}
                                    type="number"
                                    isVisible={ticketData.fieldVisibility?.tareWeight ?? true}
                                    onToggleVisibility={handleVisibilityChange}
                                />
                            </div>
                            {/* فاضي: حقول الوزنة التانية والصافي والخروج
                                مخفية من شاشة الإدخال خالص، وبتظهر مع
                                صافي. القيم المحفوظة ما بتتمسحش. */}
                            {isNetMode && (
                            <VisibilityField
                                label="الوزن الثاني اجمالي (كجم)"
                                name="grossWeight"
                                value={ticketData.grossWeight}
                                onChange={handleChange}
                                type="number"
                                isVisible={ticketData.fieldVisibility?.grossWeight ?? true}
                                onToggleVisibility={handleVisibilityChange}
                            />
                            )}
                            {isNetMode && (
                            <div className="md:col-span-2">
                                <VisibilityField
                                    label="الوزن الصافي (كجم)"
                                    name="netWeight"
                                    value={ticketData.netWeight}
                                    onChange={handleChange}
                                    type="number"
                                    isVisible={ticketData.fieldVisibility?.netWeight ?? true}
                                    onToggleVisibility={handleVisibilityChange}
                                />
                            </div>
                            )}
                            <div className="md:col-span-2">
                                <SplitDateTimeField label="تاريخ ووقت الدخول" name="entryDate" value={ticketData.entryDate} onChange={handleChange as (e: { target: { name: string; value: string; type?: string } }) => void} isVisible={ticketData.fieldVisibility?.entryDate ?? true} onToggleVisibility={handleVisibilityChange} />
                            </div>
                            {isNetMode && (
                            <div className="md:col-span-2">
                                <SplitDateTimeField label="تاريخ ووقت الخروج" name="exitDate" value={ticketData.exitDate} onChange={handleChange as (e: { target: { name: string; value: string; type?: string } }) => void} isVisible={ticketData.fieldVisibility?.exitDate ?? true} onToggleVisibility={handleVisibilityChange} />
                            </div>
                            )}
                            {PRINT_DATE_TEMPLATE_IDS.includes(ticketData.template) && (
                                <div className="md:col-span-2">
                                    <SplitDateField label="تاريخ الطباعة" name="printDate" value={ticketData.printDate ?? ''} onChange={handleChange as (e: { target: { name: string; value: string; type?: string } }) => void} isVisible={ticketData.fieldVisibility?.printDate ?? true} onToggleVisibility={handleVisibilityChange} />
                                </div>
                            )}
                        </div>
                    </Section>

                    <Section title="بيانات إضافية">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <VisibilityField label="اسم المشغل" name="operatorName" value={ticketData.operatorName} onChange={handleChange} isVisible={ticketData.fieldVisibility?.operatorName ?? true} onToggleVisibility={handleVisibilityChange} />
                         <VisibilityField label="السعر" name="price" value={ticketData.price} onChange={handleChange} type="number" isVisible={ticketData.fieldVisibility?.price ?? true} onToggleVisibility={handleVisibilityChange} />
                       </div>
                       {fieldUsed('notes') && (
                       <div className="mt-4">
                           <VisibilityField label="ملاحظات" name="notes" value={ticketData.notes} onChange={handleChange} as="textarea" isVisible={ticketData.fieldVisibility?.notes ?? true} onToggleVisibility={handleVisibilityChange} />
                       </div>
                       )}
                     </Section>

                     <Section title="تخصيص الخطوط والأرقام (للقوالب المخصصة)">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div>
                                 <label htmlFor="textFont" className="block text-sm font-medium text-slate-600 mb-1">نوع الخط</label>
                                 <select
                                     id="textFont"
                                     name="textFont"
                                     aria-label="نوع الخط"
                                     value={ticketData.textFont || 'font-arial'}
                                     onChange={handleSelectChange}
                                     className="w-full p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                                 >
                                     <option value="font-arial">الافتراضي (Arial) - أريال</option>
                                     <option value="font-sans">نظام (System Sans) - انجليزي</option>
                                     <option value="font-cairo">كايرو (Cairo) - عريض وعصري</option>
                                     <option value="font-amiri">أميري (Amiri) - رسمي وكلاسيكي</option>
                                 </select>
                             </div>
                             <div>
                                 <label htmlFor="numberStyle" className="block text-sm font-medium text-slate-600 mb-1">لغة الأرقام العامة</label>
                                 <select
                                     id="numberStyle"
                                     name="numberStyle"
                                     aria-label="لغة الأرقام العامة"
                                     value={ticketData.numberStyle || 'english'}
                                     onChange={handleSelectChange}
                                     className="w-full p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                                 >
                                     <option value="english">إنجليزية (12345)</option>
                                     <option value="arabic">عربية شرقية (١٢٣٤٥)</option>
                                 </select>
                             </div>
                             <div>
                                 <label htmlFor="dateNumberStyle" className="block text-sm font-medium text-slate-600 mb-1">لغة أرقام التاريخ</label>
                                 <select
                                     id="dateNumberStyle"
                                     name="dateNumberStyle"
                                     aria-label="لغة أرقام التاريخ"
                                     value={ticketData.dateNumberStyle || 'english'}
                                     onChange={handleSelectChange}
                                     className="w-full p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                                 >
                                     <option value="english">إنجليزية (12345)</option>
                                     <option value="arabic">عربية شرقية (١٢٣٤٥)</option>
                                 </select>
                             </div>
                             <div>
                                 <label htmlFor="timeNumberStyle" className="block text-sm font-medium text-slate-600 mb-1">لغة أرقام الوقت</label>
                                 <select
                                     id="timeNumberStyle"
                                     name="timeNumberStyle"
                                     aria-label="لغة أرقام الوقت"
                                     value={ticketData.timeNumberStyle || 'english'}
                                     onChange={handleSelectChange}
                                     className="w-full p-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500"
                                 >
                                     <option value="english">إنجليزية (12345)</option>
                                     <option value="arabic">عربية شرقية (١٢٣٤٥)</option>
                                 </select>
                             </div>
                         </div>
                     </Section>
                 </div>

                <div className="lg:col-span-2">
                    <div className="sticky top-8">
                        <Section title="معاينة القالب">
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="template" className="block text-sm font-medium text-slate-600 mb-1">اختر القالب</label>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                        {TEMPLATES.map(template => (
                                            <button
                                                key={template.id}
                                                type="button"
                                                onClick={() => handleTemplateChange(template.id)}
                                                className={`min-h-[2.75rem] px-2 py-2 text-sm rounded-md border-2 transition-all ${ticketData.template === template.id ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold' : 'border-slate-200 hover:border-blue-300'}`}
                                            >
                                                {template.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="showGrid"
                                        checked={showGrid}
                                        onChange={(e) => setShowGrid(e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <label htmlFor="showGrid" className="mr-2 block text-sm text-slate-700">إظهار الشبكة</label>
                                </div>
                            </div>
                        </Section>
                        <div className="flex items-center gap-2 mt-4">
                            <button
                                type="button"
                                onClick={() => setManualScale(Math.min(3, scale * 1.25))}
                                className="flex-1 min-h-[2.75rem] px-4 text-sm font-bold bg-white text-slate-800 rounded-md hover:bg-slate-100 border border-slate-300 transition-colors"
                                aria-label="تكبير المعاينة"
                            >
                                تكبير +
                            </button>
                            <button
                                type="button"
                                onClick={() => setManualScale(Math.max(0.2, scale / 1.25))}
                                className="flex-1 min-h-[2.75rem] px-4 text-sm font-bold bg-white text-slate-800 rounded-md hover:bg-slate-100 border border-slate-300 transition-colors"
                                aria-label="تصغير المعاينة"
                            >
                                تصغير −
                            </button>
                            <button
                                type="button"
                                onClick={() => setManualScale(null)}
                                className="flex-1 min-h-[2.75rem] px-4 text-sm font-bold bg-white text-slate-800 rounded-md hover:bg-slate-100 border border-slate-300 transition-colors"
                                aria-label="ملاءمة المعاينة لعرض الشاشة"
                            >
                                ملاءمة العرض
                            </button>
                        </div>
                        {previewSheet}
                    </div>
                </div>
            </div>

            {saveBar}
        </form>
    );
};

export default TicketEditor;
