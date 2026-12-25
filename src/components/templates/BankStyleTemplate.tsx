import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDateTime } from '../../piscool/format';

interface TemplateProps { data: TicketData; }

const BankStyleTemplate = ({ data }: TemplateProps) => {
  const { fieldVisibility: vis } = data;
  const formatNumber = (num: number | string) => fmtNum(data, num, true);

  const TableRow = ({ label, value, bg }: { label: string; value: string | number; bg?: boolean }) => (
    <div className={`grid grid-cols-3 border-b border-sky-200 ${bg ? 'bg-sky-50' : 'bg-white'}`}>
      <div className="col-span-1 border-l border-sky-200 p-3 font-bold text-sky-900 text-sm bg-sky-100/30 flex items-center">{label}</div>
      <div className="col-span-2 p-3 text-slate-800 font-medium text-sm flex items-center">{String(value) || '\u00A0'}</div>
    </div>
  );

  return (
    <div className="bg-white p-8 max-w-4xl mx-auto shadow-md border border-slate-300 font-serif relative">
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] select-none pointer-events-none">
        <svg viewBox="0 0 100 100" className="w-[500px] h-[500px] fill-sky-900">
           <path d="M50 0 L100 25 L100 75 L50 100 L0 75 L0 25 Z" />
        </svg>
      </div>

      <header className="flex flex-col md:flex-row justify-between items-center md:items-end border-b-4 border-sky-900 pb-6 mb-8 relative z-10 gap-4">
        <div className="text-center md:text-right">
          <h1 className="text-3xl font-black text-sky-900">{vis?.weighbridgeName !== false ? data.weighbridgeName : ''}</h1>
          <p className="text-sky-700 mt-2 font-bold">{vis?.companyName !== false ? data.companyName : ''}</p>
        </div>
        <div className="text-center md:text-left">
          <p className="text-sm text-sky-600 font-bold mb-2">إشعار وزن رسمي / OFFICIAL WEIGHING RECEIPT</p>
          <div className="border-2 border-slate-300 px-6 py-2 text-xl font-mono text-cyan-950 bg-slate-50 shadow-inner inline-block">
             NO: {vis?.ticketNo !== false ? data.ticketNo : ''}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
        <div className="border-2 border-sky-900 rounded-sm overflow-hidden bg-white shadow-sm">
          <div className="bg-sky-900 text-white p-3 text-center font-bold text-lg tracking-wider">بيانات المعاملة الأساسية</div>
          <TableRow label="اسم العميل" value={vis?.customerName !== false ? data.customerName : ''} />
          <TableRow label="رقم المركبة" value={vis?.vehicleNo !== false ? data.vehicleNo : ''} bg />
          <TableRow label="رقم المقطورة" value={vis?.trailerNo !== false ? data.trailerNo : ''} />
          <TableRow label="نوع الحمولة" value={vis?.item !== false ? data.item : ''} bg />
          <TableRow label="سائق المركبة" value={vis?.driverName !== false ? data.driverName : ''} />
          <TableRow label="نوع السيارة" value={vis?.vehicleType !== false ? data.vehicleType : ''} bg />
          <TableRow label="ملاحظات" value={vis?.notes !== false ? data.notes : ''} />
        </div>

        <div className="border-2 border-sky-900 rounded-sm overflow-hidden flex flex-col bg-white shadow-sm">
          <div className="bg-sky-900 text-white p-3 text-center font-bold text-lg tracking-wider">الأوزان والحسابات</div>
          <TableRow label="تاريخ الدخول" value={vis?.entryDate !== false ? fmtDateTime(data, data.entryDate) : ''} />
          <TableRow label="تاريخ الخروج" value={vis?.exitDate !== false ? fmtDateTime(data, data.exitDate) : ''} bg />
          <TableRow label="سعر الوزنة" value={vis?.price !== false ? `${formatNumber(data.price)} جنيهاً` : ''} />
          <TableRow label="الوزن الإجمالي" value={vis?.grossWeight !== false ? formatNumber(data.grossWeight) + ' كجم' : ''} bg />
          <TableRow label="الوزن الفارغ" value={vis?.tareWeight !== false ? formatNumber(data.tareWeight) + ' كجم' : ''} />

          <div className="mt-auto bg-sky-50 p-6 border-t-[3px] border-sky-900 flex justify-between items-center">
            <span className="text-lg font-bold text-sky-900">الوزن الصافي المعتمد:</span>
            <span className="text-4xl font-black text-slate-900">{vis?.netWeight !== false ? formatNumber(data.netWeight) : ''} <span className="text-sm font-bold text-slate-600">كجم</span></span>
          </div>
        </div>
      </div>

      <footer className="mt-12 pt-6 border-t-2 border-slate-200 grid grid-cols-3 text-center text-sm font-bold text-sky-900 relative z-10">
         <div>توقيع السائق<br/><br/>__________________</div>
         <div>تم الإصدار بواسطة<br/><span className="text-slate-600 font-normal mt-4 inline-block">{vis?.operatorName !== false ? data.operatorName : ''}</span></div>
         <div>الختم المعتمد<br/><br/><div className="w-20 h-20 rounded-full border-2 border-dashed border-sky-300 mx-auto"></div></div>
      </footer>
    </div>
  );
};
export default BankStyleTemplate;
