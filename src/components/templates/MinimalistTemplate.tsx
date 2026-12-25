import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDateTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const MinimalistTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  const Item = ({ label, value }: { label: string; value: string | number }) => (
    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="font-semibold text-slate-900">{String(value) || '\u00A0'}</p>
    </div>
  );

  return (
    <div className="bg-white p-8 max-w-4xl mx-auto rounded-3xl shadow-sm border border-slate-200 font-sans">
      <div className="flex justify-between items-center mb-10 pb-6 border-b border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
          <p className="text-sm text-slate-500 mt-1">{vis?.companyName !== false ? data.companyName : ''}</p>
        </div>
        <div className="text-left bg-blue-50 text-blue-700 px-5 py-2 rounded-2xl font-bold text-xl shadow-sm">
          #{vis?.ticketNo !== false ? data.ticketNo : ''}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <Item label="العميل" value={vis?.customerName !== false ? data.customerName : ''} />
        <Item label="المركبة" value={vis?.vehicleNo !== false ? data.vehicleNo : ''} />
        <Item label="سائق المركبة" value={vis?.driverName !== false ? data.driverName : ''} />
        <Item label="الصنف" value={vis?.item !== false ? data.item : ''} />
        <Item label="رقم المقطورة" value={vis?.trailerNo !== false ? data.trailerNo : ''} />
        <Item label="نوع السيارة" value={vis?.vehicleType !== false ? data.vehicleType : ''} />
        <Item label="سعر الوزنة" value={vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''} />
        <Item label="ملاحظات" value={vis?.notes !== false ? data.notes : ''} />
      </div>

      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-8 flex items-center justify-between shadow-inner border border-indigo-100/50">
         <div className="text-center flex-1">
            <p className="text-sm text-indigo-400 font-medium mb-2">الوزن الفارغ</p>
            <p className="text-2xl font-semibold text-indigo-900">{vis?.tareWeight !== false ? formatNumber(data.tareWeight) : ''} <span className="text-sm font-normal text-indigo-500">كجم</span></p>
         </div>
         <div className="w-px h-16 bg-indigo-200/50 mx-4"></div>
         <div className="text-center flex-1">
            <p className="text-sm text-indigo-400 font-medium mb-2">الوزن الإجمالي</p>
            <p className="text-2xl font-semibold text-indigo-900">{vis?.grossWeight !== false ? formatNumber(data.grossWeight) : ''} <span className="text-sm font-normal text-indigo-500">كجم</span></p>
         </div>
         <div className="text-center bg-white px-8 py-6 rounded-2xl shadow-md border border-indigo-100 flex-1 relative -mt-4 -mb-4 mr-4 transform hover:scale-105 transition-transform">
            <p className="text-sm text-blue-500 font-bold mb-2">الوزن الصافي</p>
            <p className="text-4xl font-black text-blue-700">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''} <span className="text-xl font-bold text-blue-400 mt-2 block">كجم</span></p>
         </div>
      </div>

      <div className="mt-8 flex justify-between items-center text-xs text-slate-400 bg-slate-50 p-4 rounded-xl">
        <p>الدخول: {vis?.entryDate !== false ? fmtDateTime(data, data.entryDate) : ''}</p>
        <p>الخروج: {vis?.exitDate !== false ? fmtDateTime(data, data.exitDate) : ''}</p>
        <p>تم الإصدار بواسطة: <span className="font-semibold text-slate-600">{vis?.operatorName !== false ? data.operatorName : ''}</span></p>
      </div>
    </div>
  );
};
export default MinimalistTemplate;
