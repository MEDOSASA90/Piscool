import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDate, fmtTime, printDateValue } from '../../piscool/format';

interface Props {
  data: TicketData;
}

const TicketBlock = ({ data, isCopy }: { data: TicketData; isCopy?: boolean }) => {
  const entryDate = new Date(data.entryDate);
  const exitDate = new Date(data.exitDate);

  const formatD = (d: Date, isVisible = true) => !isVisible || isNaN(d.getTime()) ? '' : fmtDate(data, d.toISOString());
  const formatT = (d: Date, isVisible = true) => !isVisible || isNaN(d.getTime()) ? '' : fmtTime(data, d.toISOString(), true);
  const formatNum = (num: number | string | undefined) => fmtNum(data, num);
  const vis = data.fieldVisibility;
  const show = (key: keyof NonNullable<typeof vis>) => vis?.[key] !== false;

  // The unlabeled date under the header is the print date.
  const printDate = show('printDate') ? fmtDate(data, printDateValue(data)) : '\u00A0';

  return (
    <div className="px-6 py-4 flex flex-col justify-between min-h-[450px] relative font-bold">
      {isCopy ? (
         <span className="absolute left-6 top-4 text-sm font-black text-gray-500 border-2 border-gray-500 px-3 py-1 rounded">(صـــورة)</span>
      ) : (
         <span className="absolute left-6 top-4 text-sm font-black border-2 border-black px-3 py-1 rounded">(أصـــــل)</span>
      )}

      {/* Header */}
      <div className="text-center font-bold mb-3">
        <h1 className="text-3xl mb-1 leading-relaxed font-black">{show('weighbridgeName') ? data.weighbridgeName : '\u00A0'}</h1>
        <p className="text-sm mb-1">{show('companyName') ? data.companyName : '\u00A0'}</p>
        <div className="flex justify-start border-b-2 border-black pb-1 text-sm">
            <span>{printDate}</span>
        </div>
      </div>

      {/* Main Container border */}
      <div className="border-2 border-black font-bold text-sm bg-white">

         {/* Row 1 */}
         <div className="flex border-b-2 border-black text-center h-8">
            <div className="w-32 border-l-2 border-black flex items-center justify-center text-base font-bold">نوع السيارة</div>
            <div className="flex-1 flex flex-col justify-center border-l-2 border-black">{show('vehicleType') ? data.vehicleType : ''}</div>
            <div className="w-[320px] flex items-center pr-2">
                <span className="w-28 text-base font-bold text-center">تذكرة الوزن رقم</span>
                <span className="flex-1 text-center text-xl font-black">{show('ticketNo') ? formatNum(data.ticketNo) : ''}</span>
            </div>
         </div>

         {/* Row 2 */}
         <div className="flex text-center h-8 border-b-2 border-black">
            <div className="w-32 border-l-2 border-black flex items-center justify-center text-base font-bold">الصنف</div>
            <div className="flex-1 border-l-2 border-black flex items-center justify-center text-base font-bold">{show('item') ? data.item : ''}</div>
            <div className="w-28 border-l-2 border-black flex items-center justify-center text-base font-bold">سعر الوزنة</div>
            <div className="w-[320px] flex items-center justify-center text-base font-bold">{show('price') ? `${formatNum(data.price)} جنيهاً` : ''}</div>
         </div>
         {/* Row 3 */}
         <div className="flex text-center h-8 border-b-2 border-black">
            <div className="w-32 border-l-2 border-black flex items-center justify-center text-base font-bold">العميل/المورد</div>
            <div className="flex-1 border-l-2 border-black flex items-center justify-center text-base">{show('customerName') ? data.customerName : ''}</div>
            <div className="w-28 border-l-2 border-black flex items-center justify-center text-base font-bold">رقم السيارة</div>
            <div className="w-[320px] flex items-center justify-center text-xl font-black tracking-widest">{show('vehicleNo') ? formatNum(data.vehicleNo) : ''}</div>
         </div>
         {/* Row 4 */}
         <div className="flex border-b-2 border-black text-center h-8">
            <div className="w-32 border-l-2 border-black flex items-center justify-center text-base font-bold">اسم السائق</div>
            <div className="flex-1 border-l-2 border-black flex items-center justify-center text-base">{show('driverName') ? data.driverName : ''}</div>
            <div className="w-28 border-l-2 border-black flex items-center justify-center text-base font-bold">رقم المقطورة</div>
            <div className="w-[320px] flex items-center justify-center text-xl font-black tracking-widest">{show('trailerNo') ? formatNum(data.trailerNo) : ''}</div>
         </div>

         {/* Row 5 - Weights and times */}
         <div className="flex text-center h-10 border-b-2 border-black">
            <div className="w-32 border-l-2 border-black flex items-center justify-center text-base font-bold">الوزن الاول</div>
            <div className="flex-1 relative border-l-2 border-black flex items-center justify-center">
                <span className="text-xl font-black">{show('tareWeight') ? formatNum(data.tareWeight) : ''}</span>
                <span className="absolute left-2 text-xs font-bold text-gray-700">kg</span>
            </div>
            <div className="w-28 border-l-2 border-black flex items-center justify-center text-base font-bold">الوزن الثانى</div>
            <div className="w-[320px] relative flex items-center justify-center">
                <span className="text-xl font-black">{show('grossWeight') ? formatNum(data.grossWeight) : ''}</span>
                <span className="absolute left-6 text-xs font-bold text-gray-700">kg</span>
            </div>
         </div>
         <div className="flex text-center h-8">
            <div className="w-32 border-l-2 border-black flex items-center justify-center text-base font-bold">وقت الدخول</div>
            <div className="flex-1 border-l-2 border-black flex items-center justify-center gap-4 text-sm font-bold" dir="ltr">
                <span>{formatD(entryDate, data.fieldVisibility?.entryDate ?? true)}</span>
                <span>{formatT(entryDate, data.fieldVisibility?.entryDate ?? true)}</span>
            </div>
            <div className="w-28 border-l-2 border-black flex items-center justify-center text-base font-bold">وقت الخروج</div>
            <div className="w-[320px] flex items-center justify-center gap-4 text-sm font-bold" dir="ltr">
                <span>{formatD(exitDate, data.fieldVisibility?.exitDate ?? true)}</span>
                <span>{formatT(exitDate, data.fieldVisibility?.exitDate ?? true)}</span>
            </div>
         </div>

      </div>

      {/* Net weight Big Row */}
      <div className="flex border-2 border-black border-t-0 mt-0 bg-gray-200">
         <div className="flex-1 border-l-2 border-black flex items-center justify-center text-3xl font-extrabold h-12">
             الوزن الصافي
         </div>
         <div className="w-[300px] border-l-2 border-black flex items-center justify-center text-4xl font-extrabold h-12 bg-white shrink-0 overflow-hidden">
             {show('netWeight') ? formatNum(data.netWeight) : ''}
         </div>
         <div className="w-20 flex items-center justify-center text-xl font-extrabold h-12 bg-white shrink-0">
             kg
         </div>
      </div>

      {/* Single Footer Item */}
      <div className="mt-4 mb-2 flex justify-between font-bold text-base">
          <div className="text-center w-48">
              <p className="border-b-2 border-black pb-1">القائم بالوزن</p>
              <p className="mt-1 text-lg">{show('operatorName') ? data.operatorName : ''}</p>
          </div>
          <p>ملاحظات : {show('notes') ? data.notes : ''}</p>
      </div>

    </div>
  );
};

const CustomRefaeyTemplate = ({ data }: Props) => {
  const fontClass = data.textFont || 'font-cairo';

  return (
    <div className={`bg-white w-[794px] text-black ${fontClass} mx-auto border-2 border-slate-300 shadow-xl flex flex-col`} dir="rtl">

      <TicketBlock data={data} isCopy={false} />

      <div className="relative w-full flex items-center justify-center my-0 py-1 bg-white">
        <div className="absolute w-full border-t-[3px] border-dashed border-gray-400"></div>
        <span className="bg-white px-2 text-gray-500 text-xl z-10 mx-auto leading-none mb-1">✂</span>
      </div>

      <TicketBlock data={data} isCopy={true} />

    </div>
  );
};

export default CustomRefaeyTemplate;
