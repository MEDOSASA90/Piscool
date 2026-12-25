import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDate, fmtTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const BoardingPassTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  const Block = ({ label, value }: { label: string; value: string | number }) => (
    <div className="mb-4">
      <p className="text-[10px] uppercase text-rose-200 tracking-wider mb-1 font-sans">{label}</p>
      <p className="font-bold text-white text-lg leading-none">{String(value) || '\u00A0'}</p>
    </div>
  );

  return (
    <div className="bg-white p-4 mx-auto max-w-5xl font-sans text-slate-900 flex flex-col md:flex-row shadow-2xl overflow-hidden rounded-2xl border border-slate-200">

      {/* Main Ticket */}
      <div className="flex-1 bg-slate-50 relative overflow-hidden flex flex-col">
        <div className="bg-rose-700 text-white px-8 py-6 flex justify-between items-center relative z-10 border-b-4 border-rose-900/30">
           <div>
             <h1 className="text-3xl font-black tracking-tight">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
             <p className="text-rose-200 text-sm mt-1 font-medium tracking-wide">{vis?.companyName !== false ? data.companyName : ''}</p>
           </div>
           <div className="text-right bg-rose-800/50 p-3 rounded-lg border border-rose-600/50 shadow-inner">
             <p className="text-xs text-rose-300 uppercase font-bold tracking-wider mb-1">Ticket ID</p>
             <p className="text-3xl font-mono tracking-widest font-bold">{vis?.ticketNo !== false ? data.ticketNo : ''}</p>
           </div>
        </div>

        <div className="px-8 py-8 flex-1 flex flex-col justify-between">
           <div className="flex justify-between items-center mb-10">
              <div className="flex-1">
                 <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Customer / Client</p>
                 <p className="text-3xl font-black text-slate-800">{vis?.customerName !== false ? data.customerName : ''}</p>
              </div>
              <div className="flex-1 text-center flex flex-col items-center">
                 <svg className="w-10 h-10 text-rose-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                 </svg>
              </div>
              <div className="flex-1 text-left md:text-right border-r-4 md:border-r-0 md:border-l-4 border-rose-500 pl-0 md:pl-4 pr-4 md:pr-0">
                 <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Payload / Item</p>
                 <p className="text-3xl font-black text-slate-800">{vis?.item !== false ? data.item : ''}</p>
              </div>
           </div>

           <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-auto border-t-2 border-slate-200 pt-8">
              <div>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Vehicle No.</p>
                 <p className="font-bold text-xl text-slate-700">{vis?.vehicleNo !== false ? data.vehicleNo : ''}</p>
              </div>
              <div>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Driver</p>
                 <p className="font-bold text-xl text-slate-700">{vis?.driverName !== false ? data.driverName : ''}</p>
              </div>
              <div>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Trailer No.</p>
                 <p className="font-bold text-xl text-slate-700">{vis?.trailerNo !== false ? data.trailerNo : ''}</p>
              </div>
              <div>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Vehicle Type</p>
                 <p className="font-bold text-xl text-slate-700">{vis?.vehicleType !== false ? data.vehicleType : ''}</p>
              </div>
              <div>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Entry</p>
                 <p className="font-bold text-slate-700">{vis?.entryDate !== false ? fmtTime(data, data.entryDate) : ''}</p>
                 <p className="text-xs text-slate-400">{vis?.entryDate !== false ? fmtDate(data, data.entryDate) : ''}</p>
              </div>
              <div>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Exit</p>
                 <p className="font-bold text-slate-700">{vis?.exitDate !== false ? fmtTime(data, data.exitDate) : ''}</p>
                 <p className="text-xs text-slate-400">{vis?.exitDate !== false ? fmtDate(data, data.exitDate) : ''}</p>
              </div>
           </div>
        </div>
      </div>

      {/* Dashed Separator */}
      <div className="hidden md:flex flex-col items-center justify-center bg-slate-50 relative border-l-2 border-dashed border-slate-300 w-12 cursor-pointer hover:bg-slate-100 transition-colors">
         <div className="absolute top-[-15px] w-8 h-8 bg-white rounded-full border border-slate-200 shadow-inner"></div>
         <div className="text-slate-300 select-none writing-vertical-lr text-sm font-bold tracking-[0.3em] uppercase">Tear Here</div>
         <div className="absolute bottom-[-15px] w-8 h-8 bg-white rounded-full border border-slate-200 shadow-inner"></div>
      </div>

      {/* Stub */}
      <div className="w-full md:w-72 bg-rose-600 p-8 flex flex-col justify-between shadow-2xl relative z-10">
         <div className="bg-rose-800/50 p-2 text-center rounded text-rose-200 font-mono text-xs mb-6 border border-rose-500/30">WEIGHT STUB</div>
         <Block label="Ticket / Receipt" value={vis?.ticketNo !== false ? data.ticketNo : ''} />
         <Block label="Gross Weight" value={vis?.grossWeight !== false ? formatNumber(data.grossWeight) + ' KG' : ''} />
         <Block label="Tare Weight" value={vis?.tareWeight !== false ? formatNumber(data.tareWeight) + ' KG' : ''} />
         <Block label="Operator" value={vis?.operatorName !== false ? data.operatorName : ''} />
         <Block label="Price" value={vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''} />
         <Block label="Notes" value={vis?.notes !== false ? data.notes : ''} />
         <div className="mt-6 bg-white p-4 rounded-xl text-center shadow-lg transform -rotate-1 hover:rotate-0 transition-transform">
            <p className="text-[10px] text-rose-600 font-black uppercase tracking-widest mb-1">Net Weight</p>
            <p className="text-4xl font-black text-slate-900">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''} <span className="text-sm font-bold text-slate-400">KG</span></p>
         </div>
      </div>
    </div>
  );
};
export default BoardingPassTemplate;
