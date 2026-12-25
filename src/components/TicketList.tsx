import React, { useState } from 'react';
import type { TicketData } from '../piscool/types';
import { PlusIcon, PencilIcon, TrashIcon, DownloadIcon, FileTextIcon, PrinterIcon, CopyIcon, BoltIcon } from './icons';
import { todayDateString } from '../piscool/format';

interface TicketListProps {
  tickets: TicketData[];
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onConvertToNet: (id: string) => void;
  onBulkConvertToNet: () => void;
  onExportCopies: (id: string) => void;
  onWhatsApp: (id: string) => void;
  onDelete: (id: string) => void;
  onAddNew: () => void;
  onQuickEntry: () => void;
  onExportDay: (mode: 'empty' | 'net', ticketNos: string[]) => Promise<void>;
  onShareDay: (mode: 'empty' | 'net', ticketNos: string[]) => Promise<void>;
  onExportJPG: (id: string) => void;
  onExportPDF: (id: string) => void;
  onExportThermal: (id: string) => void;
  selectedTicketIds: string[];
  onToggleTicketSelection: (id: string) => void;
  onToggleSelectAll: (visibleIds: string[]) => void;
  onExportSelectedPDF: () => void;
  onShareSelectedPDF: () => void;
  isExportingSelected: boolean;
  isEntitySelected: boolean;
}

// A ticket is «فاضي» when its net value is hidden (only the empty
// weighing shows); when the net shows it is «صافي». The editor's
// فاضي / صافي buttons set this along with the second weighing and exit.
const isEmptyTicket = (ticket: TicketData) => ticket.fieldVisibility?.netWeight === false;

// Search matches whichever digits the owner types: Arabic-Indic (٣٨٧٦)
// and Latin (3876) are treated the same.
const normalizeForSearch = (value: string) =>
    value
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/[\s-]/g, '')
        .toLowerCase();

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('ar-EG', {
        year: 'numeric', month: 'short', day: 'numeric'
    });
};

interface TicketSectionProps {
  title: string;
  tickets: TicketData[];
  totalCount: number;
  emptyMessage: string;
  searching: boolean;
  weightLabel: string;
  weightOf: (ticket: TicketData) => number;
  selectedTicketIds: string[];
  onToggleTicketSelection: (id: string) => void;
  onToggleSelectAll: (visibleIds: string[]) => void;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  // Only the فاضي section passes this: one tap opens the same ticket
  // with the net and exit fields showing, when the car comes back.
  onConvertToNet?: (id: string) => void;
  onExportCopies: (id: string) => void;
  onWhatsApp: (id: string) => void;
  onDelete: (id: string) => void;
  onExportJPG: (id: string) => void;
  onExportPDF: (id: string) => void;
  onExportThermal: (id: string) => void;
}

const TicketSection = ({ title, tickets, totalCount, emptyMessage, searching, weightLabel, weightOf, selectedTicketIds, onToggleTicketSelection, onToggleSelectAll, onEdit, onDuplicate, onConvertToNet, onExportCopies, onWhatsApp, onDelete, onExportJPG, onExportPDF, onExportThermal }: TicketSectionProps) => {
    const visibleIds = tickets.map(ticket => ticket.id);
    const selectedVisible = visibleIds.filter(id => selectedTicketIds.includes(id)).length;
    const allSelected = tickets.length > 0 && selectedVisible === tickets.length;
    const someSelected = selectedVisible > 0 && !allSelected;

    return (
        <section aria-label={`سندات ${title}`} className="mt-8 first:mt-0">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
                <h3 className="text-lg font-bold text-black">
                    {title}{' '}
                    <span className="text-sm font-medium text-slate-600">
                        ({searching ? `${tickets.length} من ${totalCount}` : totalCount})
                    </span>
                </h3>
                {tickets.length > 0 && (
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-black min-h-[2.75rem]">
                        <input
                            type="checkbox"
                            checked={allSelected}
                            ref={(el) => { if (el) el.indeterminate = someSelected; }}
                            onChange={() => onToggleSelectAll(visibleIds)}
                            className="w-5 h-5 accent-purple-600"
                            aria-label={`تحديد كل سندات ${title}`}
                        />
                        <span>{searching ? 'تحديد الظاهر' : 'تحديد الكل'}</span>
                    </label>
                )}
            </div>
            {tickets.length === 0 ? (
                <p className="text-sm text-slate-600 border border-dashed border-slate-300 rounded-md px-4 py-6 text-center">{emptyMessage}</p>
            ) : (
                <>
                <div className="space-y-3 md:hidden">
                    {tickets.map(ticket => (
                        <div key={ticket.id} className="border border-slate-200 rounded-md p-4 text-black">
                            <div className="flex justify-between items-start gap-3">
                                <label className="flex items-center gap-2 cursor-pointer shrink-0 pt-0.5">
                                    <input
                                        type="checkbox"
                                        checked={selectedTicketIds.includes(ticket.id)}
                                        onChange={() => onToggleTicketSelection(ticket.id)}
                                        className="w-5 h-5 accent-purple-600"
                                        aria-label={`تحديد سند ${ticket.ticketNo || ticket.vehicleNo}`}
                                    />
                                    <span className="text-sm">تحديد</span>
                                </label>
                                <div className="flex-1">
                                    <p className="font-mono font-semibold">سند {ticket.ticketNo || '-'}</p>
                                    <p className="text-sm text-slate-600">سيارة {ticket.vehicleNo || '-'}{ticket.customerName ? ` · ${ticket.customerName}` : ''}</p>
                                </div>
                                <p className="font-semibold whitespace-nowrap">{weightOf(ticket).toLocaleString()} كجم</p>
                            </div>
                            <p className="text-sm text-slate-600 mt-1">الدخول: {formatDate(ticket.entryDate)}</p>
                            <div className="flex flex-wrap gap-2 mt-3">
                                {onConvertToNet && (
                                <button onClick={() => onConvertToNet(ticket.id)} className="min-h-[3rem] px-4 text-sm font-bold bg-blue-600 text-white rounded-md" aria-label={`تحويل سند ${ticket.ticketNo || ticket.vehicleNo} لصافي`}>تحويل لصافي</button>
                                )}
                                <button onClick={() => onEdit(ticket.id)} className="min-h-[2.75rem] px-4 text-sm font-medium bg-slate-100 text-blue-700 rounded-md" aria-label={`تعديل سند ${ticket.ticketNo || ticket.vehicleNo}`}>تعديل</button>
                                <button onClick={() => onDuplicate(ticket.id)} className="min-h-[2.75rem] px-4 text-sm font-medium bg-slate-100 text-slate-800 rounded-md" aria-label={`نسخ سند ${ticket.ticketNo || ticket.vehicleNo} وتعديله`}>نسخ</button>
                                <button onClick={() => onExportJPG(ticket.id)} className="min-h-[2.75rem] px-4 text-sm font-medium bg-green-50 text-green-800 rounded-md" aria-label={`تصدير JPG سند ${ticket.ticketNo || ticket.vehicleNo}`}>تصدير JPG</button>
                                <button onClick={() => onExportPDF(ticket.id)} className="min-h-[2.75rem] px-4 text-sm font-medium bg-purple-50 text-purple-800 rounded-md" aria-label={`تصدير PDF سند ${ticket.ticketNo || ticket.vehicleNo}`}>تصدير PDF</button>
                                <button onClick={() => onExportThermal(ticket.id)} className="min-h-[2.75rem] px-4 text-sm font-medium bg-amber-50 text-amber-800 rounded-md" aria-label={`بون حراري 80mm سند ${ticket.ticketNo || ticket.vehicleNo}`}>بون حراري</button>
                                <button onClick={() => onExportCopies(ticket.id)} className="min-h-[2.75rem] px-4 text-sm font-bold bg-slate-700 text-white rounded-md" aria-label={`طباعة أصل وصورة سند ${ticket.ticketNo || ticket.vehicleNo}`}>أصل وصورة</button>
                                <button onClick={() => onWhatsApp(ticket.id)} className="min-h-[3rem] px-4 text-sm font-bold bg-green-600 text-white rounded-md" aria-label={`إرسال سند ${ticket.ticketNo || ticket.vehicleNo} واتساب للعميل`}>واتساب</button>
                                <button onClick={() => onDelete(ticket.id)} className="min-h-[2.75rem] px-4 text-sm font-medium bg-red-50 text-red-700 rounded-md" aria-label={`حذف سند ${ticket.ticketNo || ticket.vehicleNo}`}>حذف</button>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="overflow-x-auto hidden md:block">
                    <table className="w-full text-right text-black">
                        <thead className="border-b-2 border-slate-200 text-sm">
                            <tr>
                                <th className="p-3 font-semibold">تحديد</th>
                                <th className="p-3 font-semibold">رقم السند</th>
                                <th className="p-3 font-semibold">رقم السيارة</th>
                                <th className="p-3 font-semibold">العميل</th>
                                <th className="p-3 font-semibold">{weightLabel} (كجم)</th>
                                <th className="p-3 font-semibold">تاريخ الدخول</th>
                                <th className="p-3 font-semibold">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tickets.map(ticket => (
                                <tr key={ticket.id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="p-3">
                                        <input
                                            type="checkbox"
                                            checked={selectedTicketIds.includes(ticket.id)}
                                            onChange={() => onToggleTicketSelection(ticket.id)}
                                            className="w-5 h-5 accent-purple-600 cursor-pointer"
                                            aria-label={`تحديد سند ${ticket.ticketNo || ticket.vehicleNo}`}
                                        />
                                    </td>
                                    <td className="p-3 font-mono">{ticket.ticketNo}</td>
                                    <td className="p-3">{ticket.vehicleNo}</td>
                                    <td className="p-3">{ticket.customerName || '-'}</td>
                                    <td className="p-3 font-semibold">{weightOf(ticket).toLocaleString()}</td>
                                    <td className="p-3">{formatDate(ticket.entryDate)}</td>
                                    <td className="p-3">
                                        <div className="flex items-center gap-4">
                                            <button onClick={() => onEdit(ticket.id)} className="text-blue-500 hover:text-blue-700" title="تعديل" aria-label={`تعديل سند ${ticket.ticketNo || ticket.vehicleNo}`}>
                                                <PencilIcon className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => onDuplicate(ticket.id)} className="text-slate-600 hover:text-slate-900" title="نسخ وتعديل" aria-label={`نسخ سند ${ticket.ticketNo || ticket.vehicleNo} وتعديله`}>
                                                <CopyIcon className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => onDelete(ticket.id)} className="text-red-500 hover:text-red-700" title="حذف" aria-label={`حذف سند ${ticket.ticketNo || ticket.vehicleNo}`}>
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => onExportJPG(ticket.id)} className="text-green-600 hover:text-green-800" title="تصدير JPG" aria-label={`تصدير JPG سند ${ticket.ticketNo || ticket.vehicleNo}`}>
                                                <DownloadIcon className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => onExportPDF(ticket.id)} className="text-purple-600 hover:text-purple-800" title="تصدير PDF" aria-label={`تصدير PDF سند ${ticket.ticketNo || ticket.vehicleNo}`}>
                                                <FileTextIcon className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => onExportThermal(ticket.id)} className="text-amber-600 hover:text-amber-800" title="بون حراري 80mm" aria-label={`بون حراري 80mm سند ${ticket.ticketNo || ticket.vehicleNo}`}>
                                                <PrinterIcon className="w-5 h-5" />
                                            </button>
                                            {onConvertToNet && (
                                            <button onClick={() => onConvertToNet(ticket.id)} className="min-h-[2.75rem] px-3 text-sm font-bold bg-blue-600 text-white rounded-md hover:bg-blue-700 whitespace-nowrap" aria-label={`تحويل سند ${ticket.ticketNo || ticket.vehicleNo} لصافي`}>تحويل لصافي</button>
                                            )}
                                            <button onClick={() => onExportCopies(ticket.id)} className="min-h-[2.75rem] px-3 text-sm font-bold bg-slate-700 text-white rounded-md hover:bg-slate-800 whitespace-nowrap" aria-label={`طباعة أصل وصورة سند ${ticket.ticketNo || ticket.vehicleNo}`}>أصل وصورة</button>
                                            <button onClick={() => onWhatsApp(ticket.id)} className="min-h-[2.75rem] px-3 text-sm font-bold bg-green-600 text-white rounded-md hover:bg-green-700 whitespace-nowrap" aria-label={`إرسال سند ${ticket.ticketNo || ticket.vehicleNo} واتساب للعميل`}>واتساب</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                </>
            )}
        </section>
    );
};

const TicketList = ({ tickets, onEdit, onDuplicate, onConvertToNet, onBulkConvertToNet, onExportCopies, onWhatsApp, onDelete, onAddNew, onQuickEntry, onExportDay, onShareDay, onExportJPG, onExportPDF, onExportThermal, selectedTicketIds, onToggleTicketSelection, onToggleSelectAll, onExportSelectedPDF, onShareSelectedPDF, isExportingSelected, isEntitySelected }: TicketListProps) => {
    const [search, setSearch] = useState('');
    // Date filter from fixed lists (day / month / year), like the editor.
    const [filterDay, setFilterDay] = useState('');
    const [filterMonth, setFilterMonth] = useState('');
    const [filterYear, setFilterYear] = useState('');
    const [exportingDay, setExportingDay] = useState<'empty' | 'net' | null>(null);
    const sortedTickets = [...tickets]
        .sort((a, b) => b.ticketNo.localeCompare(a.ticketNo, undefined, { numeric: true, sensitivity: 'base' }));
    const selectedCount = tickets.filter(ticket => selectedTicketIds.includes(ticket.id)).length;
    const selectedEmptyCount = tickets.filter(
        ticket => selectedTicketIds.includes(ticket.id) && isEmptyTicket(ticket),
    ).length;

    const query = normalizeForSearch(search.trim());
    const searching = query.length > 0;
    const dateFilter = filterDay && filterMonth && filterYear
        ? `${filterYear}-${filterMonth}-${filterDay}`
        : '';
    const filtering = searching || dateFilter !== '';
    const matches = (ticket: TicketData) =>
        (!searching ||
            [ticket.ticketNo, ticket.vehicleNo, ticket.customerName]
                .some(value => normalizeForSearch(value || '').includes(query))) &&
        (!dateFilter || (ticket.entryDate || '').startsWith(dateFilter));

    const allEmpty = sortedTickets.filter(isEmptyTicket);
    const allNet = sortedTickets.filter(ticket => !isEmptyTicket(ticket));
    const shownEmpty = allEmpty.filter(matches);
    const shownNet = allNet.filter(matches);
    const noMatches = filtering && shownEmpty.length === 0 && shownNet.length === 0;

    // Whole-day export: the filtered date, or today when no date is
    // picked. Every ticket of that day (this entity), in serial order,
    // printed فاضي or صافي by the server export.
    const exportDate = dateFilter || todayDateString();
    const dayTickets = sortedTickets
        .filter(ticket => (ticket.entryDate || '').startsWith(exportDate))
        .sort((a, b) => a.ticketNo.localeCompare(b.ticketNo, undefined, { numeric: true, sensitivity: 'base' }));
    const exportDateLabel = (() => {
        const [y = '', m = '', d = ''] = exportDate.split('-');
        return `${parseInt(d, 10)}/${parseInt(m, 10)}/${y}`;
    })();
    const handleExportDay = async (mode: 'empty' | 'net', share = false) => {
        if (exportingDay || dayTickets.length === 0) return;
        setExportingDay(mode);
        try {
            if (share) await onShareDay(mode, dayTickets.map(ticket => ticket.ticketNo));
            else await onExportDay(mode, dayTickets.map(ticket => ticket.ticketNo));
        } finally {
            setExportingDay(null);
        }
    };
    const clearFilters = () => {
        setSearch('');
        setFilterDay('');
        setFilterMonth('');
        setFilterYear('');
    };

    const EmptyState: React.FC<{ isEntitySelected: boolean }> = ({ isEntitySelected }) => (
         <div className="text-center py-12 text-black">
            {isEntitySelected ? (
                <>
                    <p className="mb-4">لا توجد سندات لهذه الجهة بعد.</p>
                    <p>انقر على "إضافة سند جديد" للبدء.</p>
                </>
            ) : (
                <p className="mb-4">يرجى إضافة أو تحديد جهة لعرض السندات.</p>
            )}
        </div>
    );

    const sectionHandlers = {
        selectedTicketIds,
        onToggleTicketSelection,
        onToggleSelectAll,
        onEdit,
        onDuplicate,
        onExportCopies,
        onWhatsApp,
        onDelete,
        onExportJPG,
        onExportPDF,
        onExportThermal,
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
                <h2 className="text-xl font-semibold text-black">قائمة السندات</h2>
                <div className="flex items-center gap-2 flex-wrap">
                    <button
                        onClick={onExportSelectedPDF}
                        disabled={selectedCount === 0 || isExportingSelected}
                        className="flex items-center gap-2 min-h-[2.75rem] px-4 py-2 bg-purple-600 text-white rounded-md shadow-sm hover:bg-purple-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                    >
                        <FileTextIcon className="w-5 h-5" />
                        <span>{isExportingSelected ? 'جاري تجهيز PDF…' : `تصدير المحدد PDF واحد (${selectedCount})`}</span>
                    </button>
                    <button
                        onClick={onShareSelectedPDF}
                        disabled={selectedCount === 0 || isExportingSelected}
                        className="flex items-center gap-2 min-h-[2.75rem] px-4 py-2 bg-green-600 text-white font-bold rounded-md shadow-sm hover:bg-green-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                        aria-label="مشاركة السندات المحددة في ملف PDF واحد واتساب"
                    >
                        <span>{isExportingSelected ? 'جاري تجهيز PDF…' : `واتساب المحدد PDF واحد (${selectedCount})`}</span>
                    </button>
                    <button
                        onClick={onBulkConvertToNet}
                        disabled={selectedEmptyCount === 0}
                        className="flex items-center gap-2 min-h-[2.75rem] px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                        aria-label="تحويل مجموعة سندات فاضي محددة لصافي مرة واحدة بأوقات خروج متتابعة"
                    >
                        <span>تحويل فاضي المحدد لصافي ({selectedEmptyCount})</span>
                    </button>
                    <button
                        onClick={onQuickEntry}
                        disabled={!isEntitySelected}
                        className="flex items-center gap-2 min-h-[2.75rem] px-4 py-2 bg-green-600 text-white rounded-md shadow-sm hover:bg-green-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                    >
                        <BoltIcon className="w-5 h-5" />
                        <span>إدخال سريع</span>
                    </button>
                    <button
                        onClick={onAddNew}
                        disabled={!isEntitySelected}
                        className="flex items-center gap-2 min-h-[2.75rem] px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                    >
                        <PlusIcon className="w-5 h-5" />
                        <span>إضافة سند جديد</span>
                    </button>
                </div>
            </div>
            {tickets.length > 0 && isEntitySelected ? (
                <>
                <div className="flex items-center gap-2 mb-4">
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="ابحث برقم السيارة أو المسلسل أو العميل"
                        aria-label="ابحث برقم السيارة أو المسلسل أو العميل"
                        className="flex-1 min-w-0 min-h-[2.75rem] px-4 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-400"
                    />
                    {searching && (
                        <button
                            type="button"
                            onClick={() => setSearch('')}
                            className="min-h-[2.75rem] px-4 text-sm font-bold bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 border border-slate-300 transition-colors"
                            aria-label="مسح البحث"
                        >
                            مسح
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-1 sm:gap-2 flex-wrap mb-4">
                    <span className="text-sm font-medium text-slate-700 w-full sm:w-auto">فلترة بالتاريخ:</span>
                    <select aria-label="فلترة بالتاريخ - اليوم" value={filterDay} onChange={e => setFilterDay(e.target.value)} className="flex-1 min-w-[4.5rem] min-h-[2.75rem] px-1 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base">
                        <option value="">يوم</option>
                        {Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                            <option key={v} value={v}>{parseInt(v, 10)}</option>
                        ))}
                    </select>
                    <span className="font-bold text-slate-400">/</span>
                    <select aria-label="فلترة بالتاريخ - الشهر" value={filterMonth} onChange={e => setFilterMonth(e.target.value)} className="flex-1 min-w-[4.5rem] min-h-[2.75rem] px-1 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base">
                        <option value="">شهر</option>
                        {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(v => (
                            <option key={v} value={v}>{parseInt(v, 10)}</option>
                        ))}
                    </select>
                    <span className="font-bold text-slate-400">/</span>
                    <select aria-label="فلترة بالتاريخ - السنة" value={filterYear} onChange={e => setFilterYear(e.target.value)} className="flex-1 min-w-[5rem] min-h-[2.75rem] px-1 py-2 border bg-white text-slate-900 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 text-center text-base">
                        <option value="">سنة</option>
                        {(() => {
                            const currentYear = new Date().getFullYear();
                            const years = new Set(Array.from({ length: 11 }, (_, i) => currentYear - 5 + i));
                            tickets.forEach(ticket => {
                                const y = parseInt((ticket.entryDate || '').slice(0, 4), 10);
                                if (!Number.isNaN(y)) years.add(y);
                            });
                            return [...years].sort((a, b) => a - b).map(y => (
                                <option key={y} value={y.toString()}>{y}</option>
                            ));
                        })()}
                    </select>
                    {dateFilter && (
                        <button type="button" onClick={() => { setFilterDay(''); setFilterMonth(''); setFilterYear(''); }} className="min-h-[2.75rem] px-4 text-sm font-bold bg-slate-100 text-slate-800 rounded-md hover:bg-slate-200 border border-slate-300" aria-label="مسح فلترة التاريخ">
                            كل التواريخ
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                    <button
                        type="button"
                        onClick={() => handleExportDay('empty')}
                        disabled={dayTickets.length === 0 || exportingDay !== null}
                        className="min-h-[2.75rem] px-3 text-sm font-bold bg-purple-50 text-purple-800 rounded-md hover:bg-purple-100 border border-purple-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label={`تصدير يوم ${exportDateLabel} كله فاضي`}
                    >
                        {exportingDay === 'empty' ? 'جاري التصدير…' : `تصدير يوم ${exportDateLabel} فاضي (${dayTickets.length})`}
                    </button>
                    <button
                        type="button"
                        onClick={() => handleExportDay('net')}
                        disabled={dayTickets.length === 0 || exportingDay !== null}
                        className="min-h-[2.75rem] px-3 text-sm font-bold bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label={`تصدير يوم ${exportDateLabel} كله صافي`}
                    >
                        {exportingDay === 'net' ? 'جاري التصدير…' : `تصدير يوم ${exportDateLabel} صافي (${dayTickets.length})`}
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                    <button
                        type="button"
                        onClick={() => handleExportDay('empty', true)}
                        disabled={dayTickets.length === 0 || exportingDay !== null}
                        className="min-h-[2.75rem] px-3 text-sm font-bold bg-green-50 text-green-800 rounded-md hover:bg-green-100 border border-green-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label={`مشاركة يوم ${exportDateLabel} كله فاضي واتساب في ملف PDF واحد`}
                    >
                        {exportingDay === 'empty' ? 'جاري التجهيز…' : `واتساب يوم ${exportDateLabel} فاضي (${dayTickets.length})`}
                    </button>
                    <button
                        type="button"
                        onClick={() => handleExportDay('net', true)}
                        disabled={dayTickets.length === 0 || exportingDay !== null}
                        className="min-h-[2.75rem] px-3 text-sm font-bold bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label={`مشاركة يوم ${exportDateLabel} كله صافي واتساب في ملف PDF واحد`}
                    >
                        {exportingDay === 'net' ? 'جاري التجهيز…' : `واتساب يوم ${exportDateLabel} صافي (${dayTickets.length})`}
                    </button>
                </div>
                <p className="text-sm text-slate-600 mb-2">
                    الكل: {tickets.length} · فاضي: {allEmpty.length} · صافي: {allNet.length} · المحدد: {selectedCount}
                </p>
                {allEmpty.length > 0 && selectedEmptyCount === 0 && (
                    <p className="text-sm text-slate-600 mb-2">
                        لتحويل مجموعة فاضي لصافي مرة واحدة: علّم على سندات الفاضي اللي رجعت، ودوس «تحويل فاضي المحدد لصافي» فوق، وأوقات الخروج هتمشي ورا بعضها +2 أو +3 دقايق.
                    </p>
                )}
                {noMatches ? (
                    <div className="text-center py-10 text-black">
                        <p className="mb-4">لا توجد سندات مطابقة للبحث أو التاريخ المختار.</p>
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="min-h-[2.75rem] px-5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                            مسح البحث والتاريخ وعرض الكل
                        </button>
                    </div>
                ) : (
                    <>
                    {(!filtering || shownEmpty.length > 0) && (
                        <TicketSection
                            title="فاضي"
                            tickets={shownEmpty}
                            totalCount={allEmpty.length}
                            emptyMessage="لا توجد سندات فاضي بعد. افتح سندًا ودوس «فاضي» في أول المحرر وهيظهر هنا."
                            searching={filtering}
                            weightLabel="الوزن الفاضي"
                            weightOf={(ticket) => ticket.tareWeight}
                            onConvertToNet={onConvertToNet}
                            {...sectionHandlers}
                        />
                    )}
                    {(!filtering || shownNet.length > 0) && (
                        <TicketSection
                            title="صافي"
                            tickets={shownNet}
                            totalCount={allNet.length}
                            emptyMessage="لا توجد سندات صافي بعد. افتح سندًا ودوس «صافي» في أول المحرر وهيظهر هنا."
                            searching={filtering}
                            weightLabel="الوزن الصافي"
                            weightOf={(ticket) => ticket.netWeight}
                            {...sectionHandlers}
                        />
                    )}
                    </>
                )}
                </>
            ) : (
                <EmptyState isEntitySelected={isEntitySelected} />
            )}
        </div>
    );
};

export default TicketList;
