import type { TicketData } from '../../piscool/types';
import { fmtNum } from '../../piscool/format';

interface TemplateProps {
  data: TicketData;
}

const ClassicTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatDateTime = (dateString: string) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    const tLang = data.timeNumberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'ar-EG-u-nu-latn';
    const dLang = data.dateNumberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'en-GB';
    const tStr = d.toLocaleTimeString(tLang, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).replace('،', ' ');
    const dStr = d.toLocaleDateString(dLang, { year: 'numeric', month: '2-digit', day: '2-digit' });
    return `${dStr} ${tStr}`;
  };

  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  const Row = ({ label, value }: { label: string; value: string | number }) => (
    <div className="flex justify-between items-end border-b border-dotted border-slate-400 py-2">
      <span className="font-semibold text-slate-700">{label}</span>
      <span className="text-slate-900">{String(value)}</span>
    </div>
  );

  return (
    <div className="bg-white p-6 shadow-xl max-w-3xl mx-auto border-2 border-slate-800 text-slate-900">
      <header className="text-center mb-4">
        <h1 className="text-xl font-bold">{vis?.weighbridgeName !== false ? data.weighbridgeName : '\u00A0'}</h1>
        <p className="text-xs">{vis?.companyName !== false ? data.companyName : '\u00A0'}</p>
      </header>

      <div className="space-y-1 text-xs pt-4">
        <Row label="رقم التذكرة" value={vis?.ticketNo !== false ? data.ticketNo : ''} />
        <Row label="العميل" value={vis?.customerName !== false ? data.customerName : ''} />
        <Row label="رقم السيارة" value={vis?.vehicleNo !== false ? data.vehicleNo : ''} />
        <Row label="رقم المقطورة" value={vis?.trailerNo !== false ? data.trailerNo : ''} />
        <Row label="الصنف" value={vis?.item !== false ? data.item : ''} />
        <Row label="وقت الدخول" value={vis?.entryDate !== false ? formatDateTime(data.entryDate) : ''} />
        <Row label="وقت الخروج" value={vis?.exitDate !== false ? formatDateTime(data.exitDate) : ''} />
        <Row label="السائق" value={vis?.driverName !== false ? data.driverName : ''} />
        <Row label="نوع السيارة" value={vis?.vehicleType !== false ? data.vehicleType : ''} />
        <Row label="المشغل" value={vis?.operatorName !== false ? data.operatorName : ''} />
        <Row label="سعر الوزنة" value={vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''} />
        <Row label="ملاحظات" value={vis?.notes !== false ? data.notes : ''} />
      </div>

      <div className="mt-6 border-2 border-slate-800 p-2">
        <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-1">
                <p className="text-[10px] uppercase">الوزن الفارغ</p>
                <p className="font-bold text-base">{vis?.tareWeight !== false ? formatNumber(data.tareWeight) : '\u00A0'}</p>
            </div>
            <div className="p-1 border-x border-slate-400">
                <p className="text-[10px] uppercase">الوزن الإجمالي</p>
                <p className="font-bold text-base">{vis?.grossWeight !== false ? formatNumber(data.grossWeight) : '\u00A0'}</p>
            </div>
            <div className="p-1 bg-slate-200">
                <p className="text-[10px] uppercase">الوزن الصافي</p>
                <p className="font-bold text-base">{vis?.netWeight !== false ? formatNumber(data.netWeight) : '\u00A0'}</p>
            </div>
        </div>
      </div>
        <div className="text-center mt-2">
            <span className="font-semibold text-lg">{vis?.netWeight !== false ? formatNumber(data.netWeight) : '\u00A0'}</span> كجم
        </div>

      <footer className="mt-8 text-center text-[10px] text-slate-500">
        <p>توقيع السائق: ____________________</p>
        <p className="mt-4">توقيع مسؤول الميزان: ____________________</p>
      </footer>
    </div>
  );
};

export default ClassicTemplate;
