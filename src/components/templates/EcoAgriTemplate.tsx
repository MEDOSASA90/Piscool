import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDateTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const EcoAgriTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  const InfoTag = ({ label, value }: { label: string; value: string | number }) => (
    <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100/80 shadow-sm transition-all hover:shadow-md hover:bg-emerald-100/50">
       <span className="block text-xs text-emerald-600/80 mb-2 font-bold tracking-wide">{label}</span>
       <span className="block font-bold text-emerald-900 text-lg">{String(value) || '\u00A0'}</span>
    </div>
  );

  return (
    <div className="bg-[#fcfdfa] p-10 max-w-4xl mx-auto rounded-[2rem] shadow-sm border border-emerald-100 text-emerald-950 font-sans relative overflow-hidden">
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-emerald-100 rounded-full mix-blend-multiply opacity-60 pointer-events-none"></div>
      <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-lime-100 rounded-full mix-blend-multiply opacity-60 pointer-events-none"></div>

      <header className="relative z-10 flex flex-col items-center text-center mb-12 pb-8 border-b-[3px] border-dotted border-emerald-200">
         <div className="w-20 h-20 bg-emerald-500 text-white rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/30 transform -rotate-3 hover:rotate-0 transition-transform">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
         </div>
         <h1 className="text-4xl font-black text-emerald-800 tracking-tight">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
         <p className="text-emerald-600 font-bold mt-2 text-lg">{vis?.companyName !== false ? data.companyName : ''}</p>
         <div className="mt-6 bg-white px-6 py-2 rounded-full border border-emerald-200 text-sm font-bold text-emerald-700 shadow-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            إيصال استلام محاصيل - رقم {vis?.ticketNo !== false ? data.ticketNo : ''}
         </div>
      </header>

      <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
         <InfoTag label="المورّد / العميل" value={vis?.customerName !== false ? data.customerName : ''} />
         <InfoTag label="المحصول / الصنف" value={vis?.item !== false ? data.item : ''} />
         <InfoTag label="المركبة" value={vis?.vehicleNo !== false ? data.vehicleNo : ''} />
         <InfoTag label="السائق" value={vis?.driverName !== false ? data.driverName : ''} />
         <InfoTag label="رقم المقطورة" value={vis?.trailerNo !== false ? data.trailerNo : ''} />
         <InfoTag label="نوع السيارة" value={vis?.vehicleType !== false ? data.vehicleType : ''} />
         <InfoTag label="سعر الوزنة" value={vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''} />
         <InfoTag label="ملاحظات" value={vis?.notes !== false ? data.notes : ''} />
      </div>

      <div className="relative z-10 bg-white rounded-3xl p-8 border border-emerald-100 shadow-md flex flex-col md:flex-row items-center justify-around gap-8">
          <div className="text-center w-full md:w-auto">
             <p className="text-emerald-600 text-sm font-bold mb-2 uppercase tracking-wide">الوزن القائم (إجمالي)</p>
             <p className="text-3xl font-bold text-emerald-900 bg-emerald-50 py-3 rounded-xl border border-emerald-100">{vis?.grossWeight !== false ? formatNumber(data.grossWeight) : ''}</p>
          </div>
          <div className="hidden md:block w-1 h-20 bg-emerald-50 rounded-full"></div>
          <div className="text-center w-full md:w-auto">
             <p className="text-emerald-600 text-sm font-bold mb-2 uppercase tracking-wide">وزن العبوة (فارغ)</p>
             <p className="text-3xl font-bold text-emerald-900 bg-emerald-50 py-3 rounded-xl border border-emerald-100">{vis?.tareWeight !== false ? formatNumber(data.tareWeight) : ''}</p>
          </div>
          <div className="hidden md:block w-1 h-20 bg-emerald-50 rounded-full"></div>
          <div className="text-center bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl py-6 px-10 text-white shadow-xl shadow-emerald-500/30 transform hover:scale-105 transition-transform duration-300 w-full md:w-auto border border-emerald-400">
             <p className="text-emerald-100 text-sm font-bold mb-2 tracking-widest uppercase">الصافي المعتمد</p>
             <p className="text-5xl font-black">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''} <span className="text-xl font-medium text-emerald-200">كجم</span></p>
          </div>
      </div>

      <div className="mt-10 flex flex-col items-center border-t border-emerald-100 pt-6 relative z-10">
         <div className="flex justify-between w-full max-w-sm mb-4">
             <div className="text-center">
                 <p className="text-[10px] text-emerald-500 font-bold mb-4">توقيع المستلم</p>
                 <p className="border-b border-emerald-200 w-24"></p>
             </div>
             <div className="text-center">
                 <p className="text-[10px] text-emerald-500 font-bold mb-4">توقيع المورد</p>
                 <p className="border-b border-emerald-200 w-24"></p>
             </div>
         </div>
         <p className="text-xs text-emerald-600/60 font-medium">الدخول: {vis?.entryDate !== false ? fmtDateTime(data, data.entryDate) : ''}</p>
         <p className="text-xs text-emerald-600/60 font-medium">الخروج: {vis?.exitDate !== false ? fmtDateTime(data, data.exitDate) : ''}</p>
         <p className="text-xs text-emerald-600/60 font-medium">المشغل: {vis?.operatorName !== false ? data.operatorName : ''}</p>
      </div>
    </div>
  );
};
export default EcoAgriTemplate;
