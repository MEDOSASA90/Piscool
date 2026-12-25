import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDate, fmtTime } from '../../piscool/format';

interface TemplateProps {
  data: TicketData;
}

const ModernTemplate = ({ data }: TemplateProps) => {
    const { fieldVisibility: vis } = data;
    const formatDate = (dateString: string) => fmtDate(data, dateString);
    const formatTime = (dateString: string) => fmtTime(data, dateString, true);

    return (
        <div className="bg-white p-8 rounded-lg shadow-xl max-w-3xl mx-auto border-t-8 border-blue-600 text-slate-800">
            <header className="flex justify-between items-center pb-4 border-b-2 border-slate-200">
                <div>
                    <h1 className="text-2xl font-bold text-blue-700">{vis?.weighbridgeName !== false ? data.weighbridgeName : '\u00A0'}</h1>
                    <p className="text-slate-500">{vis?.companyName !== false ? data.companyName : '\u00A0'}</p>
                </div>
                <div className="text-right">
                    <p className="text-slate-500">رقم: <span className="font-mono">{vis?.ticketNo !== false ? data.ticketNo : ''}</span></p>
                </div>
            </header>

            <section className="grid grid-cols-2 gap-x-8 gap-y-4 my-6">
                <div><strong className="text-slate-500 w-28 inline-block">العميل:</strong> {vis?.customerName !== false ? data.customerName : ''}</div>
                <div><strong className="text-slate-500 w-28 inline-block">الصنف:</strong> {vis?.item !== false ? data.item : ''}</div>
                <div><strong className="text-slate-500 w-28 inline-block">رقم السيارة:</strong> {vis?.vehicleNo !== false ? data.vehicleNo : ''}</div>
                <div><strong className="text-slate-500 w-28 inline-block">رقم المقطورة:</strong> {vis?.trailerNo !== false ? data.trailerNo : ''}</div>
                <div><strong className="text-slate-500 w-28 inline-block">السائق:</strong> {vis?.driverName !== false ? data.driverName : ''}</div>
                <div><strong className="text-slate-500 w-28 inline-block">نوع السيارة:</strong> {vis?.vehicleType !== false ? data.vehicleType : ''}</div>
                <div><strong className="text-slate-500 w-28 inline-block">المشغل:</strong> {vis?.operatorName !== false ? data.operatorName : ''}</div>
                <div><strong className="text-slate-500 w-28 inline-block">سعر الوزنة:</strong> {vis?.price !== false ? `${fmtNum(data, data.price, true)} جنيهاً` : ''}</div>
                <div><strong className="text-slate-500 w-28 inline-block">ملاحظات:</strong> {vis?.notes !== false ? data.notes : ''}</div>
            </section>

            <section className="bg-slate-50 p-6 rounded-lg my-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                        <p className="text-xs text-slate-500">الوزن الفارغ</p>
                        <p className="text-xl font-bold text-slate-700">{vis?.tareWeight !== false ? fmtNum(data, data.tareWeight, true) : '\u00A0'}</p>
                        <p className="text-[10px] text-slate-400">كجم</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500">الوزن الإجمالي</p>
                        <p className="text-xl font-bold text-slate-700">{vis?.grossWeight !== false ? fmtNum(data, data.grossWeight, true) : '\u00A0'}</p>
                        <p className="text-[10px] text-slate-400">كجم</p>
                    </div>
                    <div className={vis?.netWeight !== false ? "bg-blue-100 p-3 rounded-md" : "p-3"}>
                        <p className={`text-xs ${vis?.netWeight !== false ? 'text-blue-800' : 'text-slate-500'}`}>الوزن الصافي</p>
                        <p className={`text-xl font-bold ${vis?.netWeight !== false ? 'text-blue-800' : 'text-slate-700'}`}>{vis?.netWeight !== false ? fmtNum(data, data.netWeight, true) : '\u00A0'}</p>
                        <p className={`text-[10px] ${vis?.netWeight !== false ? 'text-blue-500' : 'text-slate-400'}`}>كجم</p>
                    </div>
                </div>
            </section>

            <section className="grid grid-cols-2 gap-8 text-xs text-slate-600 mt-8 pt-4 border-t">
                <div className="text-center">
                    <p className="font-semibold">توقيت الدخول</p>
                    <p>{vis?.entryDate !== false ? formatDate(data.entryDate) : '\u00A0'}</p>
                    <p>{vis?.entryDate !== false ? formatTime(data.entryDate) : '\u00A0'}</p>
                </div>
                <div className="text-center">
                    <p className="font-semibold">توقيت الخروج</p>
                    <p>{vis?.exitDate !== false ? formatDate(data.exitDate) : '\u00A0'}</p>
                    <p>{vis?.exitDate !== false ? formatTime(data.exitDate) : '\u00A0'}</p>
                </div>
            </section>
        </div>
    );
};

export default ModernTemplate;
