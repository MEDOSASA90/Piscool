import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDateTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const LogisticsTagTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  return (
    <div className="bg-white max-w-[400px] mx-auto border-2 border-slate-900 font-sans text-slate-900 overflow-hidden relative print:border-none print:shadow-none shadow-2xl">
      {/* Decorative Top Banner */}
      <div className="h-4 w-full bg-orange-500"></div>

      <header className="p-4 border-b-2 border-dashed border-slate-900 bg-slate-50 flex items-center justify-between">
         <div className="flex-1">
            <h1 className="text-xl font-black uppercase tracking-widest text-slate-800">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
         </div>
         <div className="text-center bg-black text-white px-2 py-1 rounded text-xs font-bold uppercase ml-2 select-none shadow-sm">
            W-RECEIPT
         </div>
      </header>

      {/* Barcode Area */}
      <div className="border-b-4 border-black p-4 text-center">
         <p className="text-[10px] uppercase font-bold text-slate-500 mb-2 tracking-widest">Tracking / Ticket ID</p>
         <div className="flex justify-center flex-col items-center">
             <div className="w-full h-12 flex justify-between gap-px opacity-90 px-4">
                 {/* Fake Barcode lines */}
                 {[...Array(30)].map((_, i) => (
                    <div key={i} className="bg-black" style={{ width: Math.random() > 0.5 ? '4px' : '2px', height: '100%' }}></div>
                 ))}
             </div>
             <p className="mt-2 text-2xl font-mono font-black tracking-[0.5em]">{vis?.ticketNo !== false ? data.ticketNo : ''}</p>
         </div>
      </div>

      <div className="grid grid-cols-2 p-4 gap-4 border-b border-slate-300">
         <div className="border-r border-slate-300 pr-4">
             <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">From / Customer</p>
             <p className="font-bold text-lg leading-tight uppercase font-serif">{vis?.customerName !== false ? data.customerName : ''}</p>
         </div>
         <div className="pl-2">
             <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">To / Destination</p>
             <p className="font-bold text-lg leading-tight uppercase font-serif">{vis?.companyName !== false ? data.companyName : ''}</p>
         </div>
      </div>

      <div className="p-4 bg-orange-50 border-b border-black">
         <p className="text-[10px] uppercase font-bold text-orange-800 tracking-widest mb-1">Content / Commodity</p>
         <p className="text-3xl font-black text-slate-900">{vis?.item !== false ? data.item : ''}</p>
      </div>

      <div className="grid grid-cols-2 text-sm">
         <div className="border-r border-b border-slate-300 p-4">
             <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Vehicle</p>
             <p className="font-bold">{vis?.vehicleNo !== false ? data.vehicleNo : ''}</p>
         </div>
         <div className="border-b border-slate-300 p-4">
             <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Trailer</p>
             <p className="font-bold">{vis?.trailerNo !== false ? data.trailerNo : ''}</p>
         </div>
      </div>

      {/* Weights */}
      <div className="p-4 grid grid-cols-3 gap-2 border-b-4 border-black text-center">
         <div className="bg-slate-100 p-2 rounded">
             <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Gross</p>
             <p className="font-mono font-bold">{vis?.grossWeight !== false ? formatNumber(data.grossWeight) : ''}</p>
         </div>
         <div className="bg-slate-100 p-2 rounded">
             <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Tare</p>
             <p className="font-mono font-bold">{vis?.tareWeight !== false ? formatNumber(data.tareWeight) : ''}</p>
         </div>
         <div className="bg-orange-500 text-white p-2 rounded shadow-sm">
             <p className="text-[10px] uppercase font-bold mb-1">Net (KG)</p>
             <p className="font-mono font-black text-lg">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''}</p>
         </div>
      </div>

      <div className="grid grid-cols-2 text-sm">
         <div className="border-r border-b border-slate-300 p-4">
             <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Driver</p>
             <p className="font-bold">{vis?.driverName !== false ? data.driverName : ''}</p>
         </div>
         <div className="border-b border-slate-300 p-4">
             <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Vehicle Type</p>
             <p className="font-bold">{vis?.vehicleType !== false ? data.vehicleType : ''}</p>
         </div>
         <div className="border-r border-b border-slate-300 p-4">
             <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Price</p>
             <p className="font-bold">{vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''}</p>
         </div>
         <div className="border-b border-slate-300 p-4">
             <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Notes</p>
             <p className="font-bold">{vis?.notes !== false ? data.notes : ''}</p>
         </div>
      </div>

      <div className="p-4 text-[10px] font-bold text-slate-500 flex flex-col gap-1 uppercase tracking-widest">
         <span>Entry: {vis?.entryDate !== false ? fmtDateTime(data, data.entryDate) : ''}</span>
         <span>Exit: {vis?.exitDate !== false ? fmtDateTime(data, data.exitDate) : ''}</span>
         <span>Op: {vis?.operatorName !== false ? data.operatorName : ''}</span>
      </div>
    </div>
  );
};
export default LogisticsTagTemplate;
