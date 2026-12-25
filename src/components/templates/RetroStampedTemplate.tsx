import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDateTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const RetroStampedTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  return (
    <div className="bg-[#f4ebd0] p-10 max-w-3xl mx-auto shadow-[inset_0_0_100px_rgba(0,0,0,0.1)] border-[3px] border-[#3e3223] font-serif text-[#2b2210] relative overflow-hidden print:bg-transparent">
      {/* Decorative Corners */}
      <div className="absolute top-2 left-2 w-4 h-4 border-t-[3px] border-l-[3px] border-[#3e3223]"></div>
      <div className="absolute top-2 right-2 w-4 h-4 border-t-[3px] border-r-[3px] border-[#3e3223]"></div>
      <div className="absolute bottom-2 left-2 w-4 h-4 border-b-[3px] border-l-[3px] border-[#3e3223]"></div>
      <div className="absolute bottom-2 right-2 w-4 h-4 border-b-[3px] border-r-[3px] border-[#3e3223]"></div>

      {/* Fake Watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none select-none">
         <span className="text-[150px] font-black -rotate-45 block transform scale-150">WEIGHBRIDGE</span>
      </div>

      <header className="text-center border-b-[3px] border-dotted border-[#3e3223] pb-8 mb-8 relative z-10">
        <h1 className="text-4xl font-extrabold tracking-widest uppercase text-[#3e3223] mb-4 drop-shadow-sm">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
        <p className="text-lg font-bold italic tracking-wider text-[#5f4d36]">{vis?.companyName !== false ? data.companyName : ''}</p>
        <div className="mt-8 font-mono border-y-2 border-[#5f4d36] inline-block px-12 py-2 text-2xl font-bold bg-[#efe0bc] transform -rotate-1">
           NO. {vis?.ticketNo !== false ? data.ticketNo : ''}
        </div>
      </header>

      <div className="relative z-10 grid grid-cols-2 gap-x-12 gap-y-8 mb-12 text-lg">
        <div className="border-b border-[#a89073] pb-2">
           <span className="font-bold uppercase tracking-wider text-[#5f4d36] text-xs block mb-1">Customer</span>
           <span className="font-black text-2xl font-mono">{vis?.customerName !== false ? data.customerName : ''}</span>
        </div>
        <div className="border-b border-[#a89073] pb-2">
           <span className="font-bold uppercase tracking-wider text-[#5f4d36] text-xs block mb-1">Vehicle License</span>
           <span className="font-black text-2xl font-mono">{vis?.vehicleNo !== false ? data.vehicleNo : ''}</span>
        </div>
        <div className="border-b border-[#a89073] pb-2">
           <span className="font-bold uppercase tracking-wider text-[#5f4d36] text-xs block mb-1">Commodity</span>
           <span className="font-black text-2xl font-mono p-1 bg-[#efe0bc]">{vis?.item !== false ? data.item : ''}</span>
        </div>
        <div className="border-b border-[#a89073] pb-2">
           <span className="font-bold uppercase tracking-wider text-[#5f4d36] text-xs block mb-1">Driver</span>
           <span className="font-black text-2xl font-mono italic">{vis?.driverName !== false ? data.driverName : ''}</span>
        </div>
        <div className="border-b border-[#a89073] pb-2">
           <span className="font-bold uppercase tracking-wider text-[#5f4d36] text-xs block mb-1">Trailer</span>
           <span className="font-black text-2xl font-mono">{vis?.trailerNo !== false ? data.trailerNo : ''}</span>
        </div>
        <div className="border-b border-[#a89073] pb-2">
           <span className="font-bold uppercase tracking-wider text-[#5f4d36] text-xs block mb-1">Vehicle Type</span>
           <span className="font-black text-2xl font-mono">{vis?.vehicleType !== false ? data.vehicleType : ''}</span>
        </div>
      </div>

      {/* Weights Box as a "Stamp" */}
      <div className="relative z-10 border-4 border-double border-[#3e3223] p-8 mt-12 bg-[#faf4e3] shadow-md transform -rotate-1">
         {/* Fake Red Stamp */}
         <div className="absolute -top-6 -right-6 w-32 h-32 border-4 border-red-800/60 rounded-full flex flex-col items-center justify-center transform rotate-[15deg] pointer-events-none mix-blend-multiply opacity-80">
            <span className="text-red-800/80 font-black text-xl tracking-widest border-b border-red-800/80 mb-1">APPROVED</span>
            <span className="text-red-800/80 font-bold text-sm">{new Date().getFullYear()}</span>
         </div>

         <div className="flex justify-between items-center text-center">
            <div className="flex-1">
               <p className="text-sm font-bold uppercase tracking-widest text-[#5f4d36] mb-2">Gross Weight</p>
               <p className="text-3xl font-mono font-bold border-b border-[#a89073] inline-block px-4 pb-1">{vis?.grossWeight !== false ? formatNumber(data.grossWeight) : ''}</p>
            </div>
            <div className="flex-1 border-x border-dotted border-[#3e3223] px-4">
               <p className="text-sm font-bold uppercase tracking-widest text-[#5f4d36] mb-2">Tare Weight</p>
               <p className="text-3xl font-mono font-bold border-b border-[#a89073] inline-block px-4 pb-1">{vis?.tareWeight !== false ? formatNumber(data.tareWeight) : ''}</p>
            </div>
            <div className="flex-1">
               <p className="text-sm font-black uppercase tracking-widest text-[#8a1a1a] mb-2">NET WEIGHT</p>
               <p className="text-5xl font-mono font-black border-b-4 border-double border-[#8a1a1a] inline-block px-4 pb-2 text-[#8a1a1a]">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''}</p>
            </div>
         </div>
      </div>

      <footer className="mt-12 flex justify-between items-end text-sm font-bold uppercase tracking-wider text-[#5f4d36]">
         <div className="space-y-4">
             <p>Entry: <span className="font-mono text-lg">{vis?.entryDate !== false ? fmtDateTime(data, data.entryDate) : ''}</span></p>
             <p>Exit: <span className="font-mono text-lg">{vis?.exitDate !== false ? fmtDateTime(data, data.exitDate) : ''}</span></p>
             <p>Price: <span className="font-mono text-lg">{vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''}</span></p>
             <p>Notes: <span className="font-mono text-lg">{vis?.notes !== false ? data.notes : ''}</span></p>
             <p>Sig. Driver: ______________________</p>
         </div>
         <div className="text-right space-y-4">
             <p>Scale Operator: <span className="font-mono text-lg">{vis?.operatorName !== false ? data.operatorName : ''}</span></p>
             <p>Sig. Operator: ______________________</p>
         </div>
      </footer>
    </div>
  );
};
export default RetroStampedTemplate;
