import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDateTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const DarkModeTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  const DataBox = ({ label, value }: { label: string; value: string | number }) => (
    <div className="border border-zinc-700/50 bg-zinc-800/30 p-4 rounded-xl text-right backdrop-blur-sm">
      <span className="block text-[11px] text-zinc-400 uppercase tracking-wider mb-2">{label}</span>
      <span className="block font-medium text-zinc-100 truncate">{String(value) || '\u00A0'}</span>
    </div>
  );

  return (
    <div className="bg-zinc-950 p-10 max-w-4xl mx-auto rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-zinc-800 text-zinc-300 relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3 pointer-events-none"></div>

      <header className="relative z-10 flex justify-between items-start border-b border-zinc-800/80 pb-8 mb-8">
        <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-l from-amber-400 to-amber-600 tracking-wide">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
            <p className="text-sm text-zinc-500 mt-2">{vis?.companyName !== false ? data.companyName : ''}</p>
        </div>
        <div className="bg-zinc-900 border border-amber-500/30 px-6 py-3 rounded-xl text-amber-500 font-mono text-2xl tracking-widest shadow-[0_0_15px_rgba(245,158,11,0.1)]">
            {vis?.ticketNo !== false ? data.ticketNo : ''}
        </div>
      </header>

      <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <DataBox label="العميل" value={vis?.customerName !== false ? data.customerName : ''} />
        <DataBox label="المركبة" value={vis?.vehicleNo !== false ? data.vehicleNo : ''} />
        <DataBox label="الصنف" value={vis?.item !== false ? data.item : ''} />
        <DataBox label="السائق" value={vis?.driverName !== false ? data.driverName : ''} />
        <DataBox label="رقم المقطورة" value={vis?.trailerNo !== false ? data.trailerNo : ''} />
        <DataBox label="نوع السيارة" value={vis?.vehicleType !== false ? data.vehicleType : ''} />
        <DataBox label="سعر الوزنة" value={vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''} />
        <DataBox label="ملاحظات" value={vis?.notes !== false ? data.notes : ''} />
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 bg-zinc-900/50 border border-zinc-800/80 p-8 rounded-2xl backdrop-blur-md">
          <div className="text-center">
              <p className="text-zinc-500 text-sm mb-3">الوزن الفارغ</p>
              <p className="text-3xl text-zinc-300 font-light tracking-wide">{vis?.tareWeight !== false ? formatNumber(data.tareWeight) : ''}</p>
          </div>
          <div className="text-center border-y md:border-y-0 md:border-x border-zinc-800/80 py-6 md:py-0">
              <p className="text-zinc-500 text-sm mb-3">الوزن الإجمالي</p>
              <p className="text-3xl text-zinc-300 font-light tracking-wide">{vis?.grossWeight !== false ? formatNumber(data.grossWeight) : ''}</p>
          </div>
          <div className="text-center bg-gradient-to-b from-amber-500/20 to-amber-500/5 rounded-xl p-6 border border-amber-500/30 shadow-[0_0_30px_rgba(245,158,11,0.15)] transform scale-105">
              <p className="text-amber-500/90 text-sm font-bold mb-2">الوزن الصافي</p>
              <p className="text-5xl text-amber-400 font-bold tracking-tight">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''}<span className="text-lg font-medium text-amber-500/50 mt-2 block">كجم</span></p>
          </div>
      </div>

      <footer className="relative z-10 mt-8 pt-6 border-t border-zinc-800/80 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-zinc-400">
        <p>الدخول: <span className="text-zinc-100">{vis?.entryDate !== false ? fmtDateTime(data, data.entryDate) : ''}</span></p>
        <p>الخروج: <span className="text-zinc-100">{vis?.exitDate !== false ? fmtDateTime(data, data.exitDate) : ''}</span></p>
        <p>المشغل: <span className="text-zinc-100">{vis?.operatorName !== false ? data.operatorName : ''}</span></p>
      </footer>
    </div>
  );
};
export default DarkModeTemplate;
