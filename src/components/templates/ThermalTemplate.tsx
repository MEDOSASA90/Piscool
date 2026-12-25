import type { TicketData } from '../../piscool/types';
import { fmtNum } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const ThermalTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatDateTime = (dateString: string) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    const tLang = data.timeNumberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'ar-EG-u-nu-latn';
    const dLang = data.dateNumberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'en-GB';
    const tStr = d.toLocaleTimeString(tLang, { hour: '2-digit', minute: '2-digit', hour12: true }).replace('،', ' ');
    const dStr = d.toLocaleDateString(dLang, { year: 'numeric', month: '2-digit', day: '2-digit' });
    return `${dStr} ${tStr}`;
  };
  const formatNumber = (num: number | string) => fmtNum(data, num, true);
  const Row = ({ label, value }: { label: string; value: string | number }) => (
    <div className="flex justify-between items-start border-b border-dashed border-slate-300 py-1 text-xs">
      <span className="font-medium text-slate-800">{label}:</span>
      <span className="text-slate-900 font-bold text-left">{String(value)}</span>
    </div>
  );

  return (
    <div className="bg-white p-4 max-w-[300px] mx-auto text-slate-900 font-mono shadow-md border-x-4 border-slate-200">
      <header className="text-center border-b-2 border-slate-800 pb-2 mb-2">
        <h1 className="text-lg font-black uppercase text-center">{vis?.weighbridgeName !== false ? data.weighbridgeName : '\u00A0'}</h1>
        <p className="text-[10px] mt-1 text-center">{vis?.companyName !== false ? data.companyName : '\u00A0'}</p>
      </header>

      <div className="text-center mb-3 flex flex-col items-center">
        <p className="text-xs text-center">رقم التذكرة</p>
        <p className="text-xl font-bold border border-slate-800 inline-block px-4 py-1 mt-1">{vis?.ticketNo !== false ? data.ticketNo : ''}</p>
      </div>

      <div className="space-y-1 mb-4">
        <Row label="العميل" value={vis?.customerName !== false ? data.customerName : ''} />
        <Row label="رقم المركبة" value={vis?.vehicleNo !== false ? data.vehicleNo : ''} />
        <Row label="رقم المقطورة" value={vis?.trailerNo !== false ? data.trailerNo : ''} />
        <Row label="الصنف" value={vis?.item !== false ? data.item : ''} />
        <Row label="دخول" value={vis?.entryDate !== false ? formatDateTime(data.entryDate) : ''} />
        <Row label="خروج" value={vis?.exitDate !== false ? formatDateTime(data.exitDate) : ''} />
        <Row label="السائق" value={vis?.driverName !== false ? data.driverName : ''} />
        <Row label="نوع السيارة" value={vis?.vehicleType !== false ? data.vehicleType : ''} />
        <Row label="سعر الوزنة" value={vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''} />
        <Row label="ملاحظات" value={vis?.notes !== false ? data.notes : ''} />
      </div>

      <div className="border border-slate-800 p-2 mb-4 bg-slate-50">
        <div className="flex justify-between text-xs mb-1">
          <span>الوزن الإجمالي:</span>
          <span>{vis?.grossWeight !== false ? formatNumber(data.grossWeight) : '\u00A0'} كجم</span>
        </div>
        <div className="flex justify-between text-xs mb-1">
          <span>الوزن الفارغ:</span>
          <span>{vis?.tareWeight !== false ? formatNumber(data.tareWeight) : '\u00A0'} كجم</span>
        </div>
        <div className="flex justify-between text-sm font-bold mt-2 pt-2 border-t border-slate-800">
          <span>الصافي:</span>
          <span className="text-lg">{vis?.netWeight !== false ? formatNumber(data.netWeight) : '\u00A0'} كجم</span>
        </div>
      </div>

      <footer className="text-center text-[10px] mt-4 pt-2 border-t border-dashed border-slate-400 flex flex-col items-center">
        <p>المشغل: {vis?.operatorName !== false ? data.operatorName : ''}</p>
        <p className="mt-1 font-bold">*** شكراً لتعاملكم ***</p>
      </footer>
    </div>
  );
};
export default ThermalTemplate;
