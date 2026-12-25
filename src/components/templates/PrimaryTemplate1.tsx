import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDate, fmtTime, printDateValue } from '../../piscool/format';

const PrimaryTemplate1 = ({ data }: { data: TicketData }) => {
    const { fieldVisibility: vis } = data;

    const formatTime = (dateString: string) => fmtTime(data, dateString, true);
    const formatDate = (dateString: string) => fmtDate(data, dateString);

    return (
        <div className="bg-white p-3 text-black max-w-3xl mx-auto font-bold" style={{ direction: 'rtl', fontSize: '10.5px', lineHeight: '1.4' }}>
            <div className="flex justify-between items-start mb-1">
                <div className="text-right">
                    <p className="text-sm font-black">{vis?.weighbridgeName !== false ? data.weighbridgeName : '\u00A0'}</p>
                    <p>{vis?.companyName !== false ? data.companyName : '\u00A0'}</p>
                </div>
            </div>

            <div className="text-center my-1">
                <span className="border-2 border-black px-8 py-1 text-sm">تذكرة الوزن</span>
            </div>

            <div className="flex justify-between items-center border-b border-black pb-1">
                <p>رقم التذكرة : {vis?.ticketNo !== false ? data.ticketNo : ''}</p>
                <p>تاريخ الطباعة : {vis?.printDate !== false ? formatDate(printDateValue(data)) : ''}</p>
            </div>

            <div className="grid grid-cols-2 gap-x-2 mt-1 border-b border-black pb-1">
                <div className="space-y-0.5">
                    <p>اسم العميل : {vis?.customerName !== false ? data.customerName : ''}</p>
                    <p>نوع السيارة : {vis?.vehicleType !== false ? data.vehicleType : ''}</p>
                    <p>رقم السيارة : {vis?.vehicleNo !== false ? data.vehicleNo : ''}</p>
                    <p>المقطورة : {vis?.trailerNo !== false ? data.trailerNo : ''}</p>
                    <p>تاريخ الدخول : {vis?.entryDate !== false ? formatDate(data.entryDate) : ''}</p>
                </div>
                <div className="space-y-0.5">
                    <p>اسم السائق : {vis?.driverName !== false ? data.driverName : ''}</p>
                    <p>نوع الحمولة : {vis?.item !== false ? data.item : ''}</p>
                    <p>وقت الدخول : {vis?.entryDate !== false ? formatTime(data.entryDate) : ''}</p>
                    <p>وقت الخروج : {vis?.exitDate !== false ? formatTime(data.exitDate) : ''}</p>
                    <p>تاريخ الخروج : {vis?.exitDate !== false ? formatDate(data.exitDate) : ''}</p>
                </div>
            </div>

            <div className="border-b border-black py-1">
                <p>الملاحظات : {vis?.notes !== false ? data.notes : ''}</p>
            </div>

            <div className="mt-1 text-center">
                <table className="w-full border-collapse border border-black">
                    <thead>
                        <tr className="border border-black bg-gray-200">
                            <th className="border border-black p-0.5 font-bold">السيارة</th>
                            <th className="border border-black p-0.5 font-bold">الوزنة الأولى</th>
                            <th className="border border-black p-0.5 font-bold">الوزنة الثانية</th>
                            <th className="border border-black p-0.5 font-bold">صافى الوزن</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border border-black">
                           <td className="border border-black p-0.5">{vis?.vehicleNo !== false ? data.vehicleNo : '\u00A0'}</td>
                           <td className="border border-black p-0.5">{vis?.tareWeight !== false ? `${fmtNum(data, data.tareWeight)} كجم` : '\u00A0'}</td>
                           <td className="border border-black p-0.5">{vis?.grossWeight !== false ? `${fmtNum(data, data.grossWeight)} كجم` : '\u00A0'}</td>
                           <td className="border border-black p-0.5">{vis?.netWeight !== false ? `${fmtNum(data, data.netWeight)} كجم` : '\u00A0'}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="mt-2 flex justify-between">
                <p>سعر الوزنة : {vis?.price !== false ? `${fmtNum(data, data.price)} جنيهاً` : ''}</p>
                <p>المشغل : {vis?.operatorName !== false ? data.operatorName : ''} ............................</p>
            </div>
        </div>
    );
};

export default PrimaryTemplate1;
