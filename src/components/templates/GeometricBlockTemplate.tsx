import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDateTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const GeometricBlockTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  const Block = ({ title, subtitle, bg = "bg-white", text = "text-black", span = false }: { title: string; subtitle: string; bg?: string; text?: string; span?: boolean }) => (
    <div className={`${bg} ${text} p-6 border-4 border-black ${span ? 'col-span-1 md:col-span-2' : ''} shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-transform hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]`}>
       <p className={`text-xs font-black uppercase tracking-widest mb-4 opacity-80 border-b-2 border-current pb-2 inline-block`}>{title}</p>
       <p className="text-3xl font-black leading-none break-words">{subtitle || '\u00A0'}</p>
    </div>
  );

  return (
    <div className="bg-[#f0f0f0] p-8 max-w-5xl mx-auto font-sans">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

         {/* Header Block spans full width */}
         <div className="col-span-1 md:col-span-4 bg-teal-400 p-8 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row justify-between items-start md:items-end">
             <div>
                <p className="text-black font-black uppercase text-sm tracking-widest mb-2 border-b-4 border-black inline-block pb-1">OFFICIAL RECEIPT</p>
                <h1 className="text-5xl md:text-6xl font-black text-black leading-none mt-4">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
                <p className="text-black font-bold text-lg mt-3">{vis?.companyName !== false ? data.companyName : ''}</p>
             </div>
             <div className="bg-white text-black px-6 py-4 border-4 border-black mt-6 md:mt-0 transform rotate-3">
                <span className="block text-sm font-black uppercase mb-1">TICKET</span>
                <span className="block text-4xl font-black">#{vis?.ticketNo !== false ? data.ticketNo : ''}</span>
             </div>
         </div>

         {/* Info Blocks */}
         <Block title="Customer" subtitle={vis?.customerName !== false ? data.customerName : ''} span />
         <Block title="Commodity" subtitle={vis?.item !== false ? data.item : ''} span />

         <Block title="Vehicle" subtitle={vis?.vehicleNo !== false ? data.vehicleNo : ''} />
         <Block title="Trailer" subtitle={vis?.trailerNo !== false ? data.trailerNo : ''} />
         <Block title="Driver" subtitle={vis?.driverName !== false ? data.driverName : ''} span />
         <Block title="Vehicle Type" subtitle={vis?.vehicleType !== false ? data.vehicleType : ''} />
         <Block title="Price" subtitle={vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''} />
         <Block title="Notes" subtitle={vis?.notes !== false ? data.notes : ''} span />

         {/* Weights Blocks */}
         <div className="col-span-1 md:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <Block title="Tare Weight" subtitle={vis?.tareWeight !== false ? formatNumber(data.tareWeight) + ' KG' : ''} bg="bg-white" />
            <Block title="Gross Weight" subtitle={vis?.grossWeight !== false ? formatNumber(data.grossWeight) + ' KG' : ''} bg="bg-white" />

            <div className="bg-rose-500 text-white p-8 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transform scale-105 z-10">
               <p className="text-sm font-black uppercase tracking-widest mb-4 border-b-4 border-black pb-2 inline-block">NET WEIGHT APPROVED</p>
               <p className="text-6xl font-black leading-none">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''}<span className="text-lg ml-2">KG</span></p>
            </div>
         </div>

         {/* Footer Block */}
         <div className="col-span-1 md:col-span-4 bg-zinc-800 text-white p-6 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] mt-8 flex flex-col md:flex-row justify-between font-mono">
             <div>
                <span className="block text-xs uppercase text-zinc-400 mb-1">Scale Operator</span>
                <span className="block text-lg font-bold">{vis?.operatorName !== false ? data.operatorName : ''}</span>
             </div>
             <div className="mt-4 md:mt-0">
                <span className="block text-xs uppercase text-zinc-400 mb-1">Entry</span>
                <span className="block text-lg font-bold">{vis?.entryDate !== false ? fmtDateTime(data, data.entryDate) : ''}</span>
             </div>
             <div className="mt-4 md:mt-0 md:text-right">
                <span className="block text-xs uppercase text-zinc-400 mb-1">Exit</span>
                <span className="block text-lg font-bold">{vis?.exitDate !== false ? fmtDateTime(data, data.exitDate) : ''}</span>
             </div>
         </div>

      </div>
    </div>
  );
};
export default GeometricBlockTemplate;
