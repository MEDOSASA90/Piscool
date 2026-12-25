import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDateTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const BoldTypographicTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  return (
    <div className="bg-white p-12 max-w-4xl mx-auto shadow-2xl font-sans text-slate-900 border-[16px] border-slate-900 selection:bg-slate-900 selection:text-white">
      <header className="flex justify-between items-baseline mb-16 border-b-[8px] border-slate-900 pb-8">
        <div className="w-2/3">
            <h1 className="text-6xl font-black tracking-tighter leading-none">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
            <p className="text-lg font-bold text-slate-500 mt-3">{vis?.companyName !== false ? data.companyName : ''}</p>
        </div>
        <div className="text-right">
            <p className="text-sm font-bold tracking-widest uppercase mb-2">TICKET NO.</p>
            <p className="text-4xl font-black">{vis?.ticketNo !== false ? data.ticketNo : ''}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16 mb-20">
        <div>
          <h2 className="text-lg font-bold tracking-widest uppercase text-slate-400 mb-2">CLIENT / CUSTOMER</h2>
          <p className="text-4xl font-black leading-tight">{vis?.customerName !== false ? data.customerName : ''}</p>
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-widest uppercase text-slate-400 mb-2">VEHICLE INFO</h2>
          <p className="text-4xl font-black leading-tight">{vis?.vehicleNo !== false ? data.vehicleNo : ''}</p>
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-widest uppercase text-slate-400 mb-2">COMMODITY</h2>
          <p className="text-4xl font-black leading-tight">{vis?.item !== false ? data.item : ''}</p>
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-widest uppercase text-slate-400 mb-2">DRIVER</h2>
          <p className="text-4xl font-black leading-tight">{vis?.driverName !== false ? data.driverName : ''}</p>
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-widest uppercase text-slate-400 mb-2">TRAILER</h2>
          <p className="text-4xl font-black leading-tight">{vis?.trailerNo !== false ? data.trailerNo : ''}</p>
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-widest uppercase text-slate-400 mb-2">VEHICLE TYPE</h2>
          <p className="text-4xl font-black leading-tight">{vis?.vehicleType !== false ? data.vehicleType : ''}</p>
        </div>
      </div>

      <div className="bg-slate-900 text-white p-12 mt-12 mb-8 transform -rotate-1 hover:rotate-0 transition-transform shadow-xl">
         <h2 className="text-2xl font-bold tracking-[0.3em] uppercase text-slate-400 mb-8 text-center bg-slate-800 py-3 rounded">AUTHORIZED WEIGHT</h2>
         <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-center md:text-right border-b md:border-b-0 md:border-l-2 border-slate-700 pb-8 md:pb-0 md:pl-12 w-full md:w-auto">
                <p className="text-sm font-bold tracking-widest uppercase text-slate-500 mb-4">GROSS (KG)</p>
                <p className="text-6xl font-black">{vis?.grossWeight !== false ? formatNumber(data.grossWeight) : ''}</p>
            </div>
            <div className="text-center md:text-right border-b md:border-b-0 md:border-l-2 border-slate-700 py-8 md:py-0 md:pl-12 w-full md:w-auto">
                <p className="text-sm font-bold tracking-widest uppercase text-slate-500 mb-4">TARE (KG)</p>
                <p className="text-6xl font-black">{vis?.tareWeight !== false ? formatNumber(data.tareWeight) : ''}</p>
            </div>
            <div className="text-center pt-8 md:pt-0 w-full md:w-auto">
                <p className="text-sm font-bold tracking-widest uppercase text-yellow-500 mb-4">NET (KG)</p>
                <p className="text-8xl font-black text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''}</p>
            </div>
         </div>
      </div>

      <footer className="flex justify-between items-end mt-16 text-lg font-bold text-slate-500">
         <div className="flex flex-col gap-2">
            <p>ENTRY: {vis?.entryDate !== false ? fmtDateTime(data, data.entryDate) : ''}</p>
            <p>EXIT: {vis?.exitDate !== false ? fmtDateTime(data, data.exitDate) : ''}</p>
            <p>PRICE: {vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''}</p>
            <p>NOTES: {vis?.notes !== false ? data.notes : ''}</p>
         </div>
         <div className="text-right">
            <p className="uppercase tracking-widest text-sm mb-4">OPERATOR: {vis?.operatorName !== false ? data.operatorName : ''}</p>
            <div className="w-48 h-2 bg-slate-900 rounded-full"></div>
         </div>
      </footer>
    </div>
  );
};
export default BoldTypographicTemplate;
