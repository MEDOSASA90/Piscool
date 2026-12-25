import { useState } from 'react';
import type { TicketData } from '../piscool/types';
import { DEFAULT_VISIBILITY } from '../piscool/constants';
import VoiceButton from './VoiceButton';

// تحويل مجموعة فاضي لصافي مرة واحدة: the marked empty tickets, in
// serial order, each gets its net value typed (or spoken) once, and the
// exit times follow each other by the picked step (+2 or +3 minutes)
// from the first exit time — the second weighing is computed
// (الفاضي + الصافي) for every ticket, never typed.

interface BulkConvertProps {
  tickets: TicketData[];
  onSave: (converted: TicketData[]) => Promise<void>;
  onClose: () => void;
}

const pad = (n: number) => n.toString().padStart(2, '0');

const toIsoLocal = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

const selectClass = 'min-h-[3.25rem] px-1 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base';

const BulkConvert = ({ tickets, onSave, onClose }: BulkConvertProps) => {
  const now = new Date();
  const [nets, setNets] = useState<Record<string, string>>({});
  const [step, setStep] = useState<2 | 3>(2);
  const [day, setDay] = useState(pad(now.getDate()));
  const [month, setMonth] = useState(pad(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [h12, setH12] = useState(pad(now.getHours() % 12 || 12));
  const [minute, setMinute] = useState(pad(now.getMinutes()));
  const [ampm, setAmpm] = useState<'AM' | 'PM'>(now.getHours() >= 12 ? 'PM' : 'AM');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const baseExit = (() => {
    let h24 = parseInt(h12, 10) % 12;
    if (ampm === 'PM') h24 += 12;
    return new Date(
      parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10),
      h24, parseInt(minute, 10), 0,
    );
  })();

  const exitFor = (index: number) => new Date(baseExit.getTime() + index * step * 60_000);

  const exitLabel = (index: number) => {
    const d = exitFor(index);
    const time = d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
    const sameDay = d.toDateString() === baseExit.toDateString();
    return sameDay
      ? time
      : `${d.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit' })} ${time}`;
  };

  const netOf = (ticket: TicketData) => parseFloat(nets[ticket.id] ?? '') || 0;
  const missing = tickets.filter((t) => netOf(t) <= 0);

  const save = async () => {
    if (saving) return;
    if (missing.length > 0) {
      setError(`اكتب قيمة الصافي لكل سند الأول. ناقص: ${missing.map((t) => t.ticketNo).join('، ')}.`);
      return;
    }
    setError('');
    setSaving(true);
    try {
      const converted = tickets.map((ticket, index) => {
        const net = netOf(ticket);
        return {
          ...ticket,
          netWeight: net,
          grossWeight: ticket.tareWeight + net,
          exitDate: toIsoLocal(exitFor(index)),
          fieldVisibility: {
            ...DEFAULT_VISIBILITY,
            ...ticket.fieldVisibility,
            tareWeight: true,
            entryDate: true,
            grossWeight: true,
            netWeight: true,
            exitDate: true,
          },
        };
      });
      await onSave(converted);
    } catch {
      setError('تعذّر تحويل المجموعة، جرّب تاني. السندات لسه فاضي زي ما هي.');
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold text-slate-900 mb-1">
          تحويل {tickets.length} سند فاضي لصافي مرة واحدة
        </h2>
        <p className="text-sm text-slate-600 mb-4">
          اكتب قيمة الصافي لكل سند، وأوقات الخروج هتمشي ورا بعضها بالخطوة اللي تختارها من وقت
          خروج أول عربية. الوزنة التانية بتتحسب لوحدها: الفاضي + الصافي.
        </p>

        <span className="block text-sm font-medium text-slate-600 mb-1">خطوة أوقات الخروج بين كل عربية والتانية</span>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button type="button" onClick={() => setStep(2)} aria-pressed={step === 2} className={`min-h-[3.25rem] px-4 rounded-md border-2 text-lg font-bold transition-colors ${step === 2 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400'}`}>
            +2 دقيقة
          </button>
          <button type="button" onClick={() => setStep(3)} aria-pressed={step === 3} className={`min-h-[3.25rem] px-4 rounded-md border-2 text-lg font-bold transition-colors ${step === 3 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400'}`}>
            +3 دقايق
          </button>
        </div>

        <span className="block text-sm font-medium text-slate-600 mb-1">تاريخ ووقت خروج أول عربية</span>
        <div className="flex items-center gap-1 sm:gap-2 flex-wrap mb-5">
          <select aria-label="تاريخ خروج أول عربية - اليوم" value={day} onChange={(e) => setDay(e.target.value)} className={`${selectClass} flex-1 min-w-[4rem]`}>
            {Array.from({ length: 31 }, (_, i) => pad(i + 1)).map((v) => (
              <option key={v} value={v}>{parseInt(v, 10)}</option>
            ))}
          </select>
          <span className="font-bold text-slate-400">/</span>
          <select aria-label="تاريخ خروج أول عربية - الشهر" value={month} onChange={(e) => setMonth(e.target.value)} className={`${selectClass} flex-1 min-w-[4rem]`}>
            {Array.from({ length: 12 }, (_, i) => pad(i + 1)).map((v) => (
              <option key={v} value={v}>{parseInt(v, 10)}</option>
            ))}
          </select>
          <span className="font-bold text-slate-400">/</span>
          <select aria-label="تاريخ خروج أول عربية - السنة" value={year} onChange={(e) => setYear(e.target.value)} className={`${selectClass} flex-1 min-w-[5rem]`}>
            {Array.from({ length: 11 }, (_, i) => now.getFullYear() - 5 + i).map((y) => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>
          <select aria-label="وقت خروج أول عربية - صباحًا أو مساءً" value={ampm} onChange={(e) => setAmpm(e.target.value as 'AM' | 'PM')} className={`${selectClass} w-16`}>
            <option value="AM">ص</option>
            <option value="PM">م</option>
          </select>
          <select aria-label="وقت خروج أول عربية - الساعة" value={h12} onChange={(e) => setH12(e.target.value)} className={`${selectClass} flex-1 min-w-[4rem]`}>
            {Array.from({ length: 12 }, (_, i) => pad(i + 1)).map((v) => (
              <option key={v} value={v}>{parseInt(v, 10)}</option>
            ))}
          </select>
          <span className="font-bold text-slate-400">:</span>
          <select aria-label="وقت خروج أول عربية - الدقيقة" value={minute} onChange={(e) => setMinute(e.target.value)} className={`${selectClass} flex-1 min-w-[4rem]`}>
            {Array.from({ length: 60 }, (_, i) => pad(i)).map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {tickets.map((ticket, index) => {
            const net = netOf(ticket);
            return (
              <div key={ticket.id} className="border border-slate-200 rounded-md p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    سند {ticket.ticketNo} · سيارة {ticket.vehicleNo || '-'}
                    {ticket.customerName ? ` · ${ticket.customerName}` : ''}
                  </p>
                  <p className="text-sm text-slate-600">
                    الفاضي: <span className="font-bold text-slate-900">{ticket.tareWeight.toLocaleString()} كجم</span>
                  </p>
                </div>
                <div className="flex items-end gap-2 mt-3">
                  <div className="flex-1 min-w-0">
                    <label htmlFor={`bulk-net-${ticket.id}`} className="block text-sm font-medium text-slate-600 mb-1">
                      قيمة الصافي لسند {ticket.ticketNo} (كجم)
                    </label>
                    <input
                      id={`bulk-net-${ticket.id}`}
                      value={nets[ticket.id] ?? ''}
                      onChange={(e) => { setNets((prev) => ({ ...prev, [ticket.id]: e.target.value })); setError(''); }}
                      inputMode="numeric"
                      type="number"
                      placeholder="اكتب قيمة الصافي"
                      aria-label={`قيمة الصافي لسند ${ticket.ticketNo} (كجم)`}
                      className="w-full min-h-[3.25rem] px-3 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                    />
                  </div>
                  <VoiceButton
                    compact
                    label="بالصوت"
                    ariaLabel={`قول قيمة الصافي لسند ${ticket.ticketNo} بالصوت`}
                    hint=""
                    onEntry={(entry) => {
                      const value = entry.netWeight ?? entry.numbers[0];
                      if (value && value > 0) {
                        setNets((prev) => ({ ...prev, [ticket.id]: String(value) }));
                        setError('');
                      }
                    }}
                  />
                </div>
                <p className="text-sm text-slate-600 mt-2" role="status">
                  الخروج: <span className="font-bold text-slate-900">{exitLabel(index)}</span>
                  {index > 0 && <span> (+{index * step} دقيقة من أول عربية)</span>}
                  {net > 0 && (
                    <> · الوزنة التانية: <span className="font-bold text-slate-900">{(ticket.tareWeight + net).toLocaleString()} كجم</span></>
                  )}
                </p>
              </div>
            );
          })}
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3">
            {error}
          </p>
        )}
      </div>
      <div className="sticky bottom-0 z-10 mt-4 bg-slate-100/95 backdrop-blur border-t border-slate-300 pb-safe">
        <div className="flex gap-3 py-3">
          <button type="button" onClick={onClose} className="min-h-[3.25rem] px-5 text-base font-bold bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">
            رجوع
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="flex-1 min-h-[3.25rem] px-4 text-base font-bold bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'جاري التحويل…' : `تحويل الكل لصافي (${tickets.length})`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkConvert;
