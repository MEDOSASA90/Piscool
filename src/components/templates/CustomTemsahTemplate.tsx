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

  const printDate = show('printDate') ? fmtDate(data, printDateValue(data)) : '';

  return (
    <div className="px-6 py-4 flex flex-col justify-between min-h-[450px]">

      {/* Header */}
      <div className="flex justify-between items-start font-bold mb-3">
        <div className="flex-1 text-right">
           <h2 className="text-xl font-black mb-1">{show('weighbridgeName') ? data.weighbridgeName : '\u00A0'}</h2>
           <p className="text-sm">{show('companyName') ? data.companyName : '\u00A0'}</p>
           <p className="text-xs mt-1">تاريخ الطباعة {printDate}</p>
        </div>

        <div className="flex-1 flex flex-col items-center justify-start">
            <div className="flex flex-col items-center gap-1">
               <span className="text-base border-b-2 border-black pb-1">تذكرة الوزن رقم</span>
               <span className="font-black text-2xl tracking-widest">{show('ticketNo') ? formatNum(data.ticketNo) : ''}</span>
            </div>
        </div>

        <div className="flex flex-col flex-1 items-end pt-2">
            {isCopy ? (
                <span className="text-xl font-black text-gray-500 border-2 border-gray-500 px-4 py-1 rounded">(صـــورة)</span>
            ) : (
                <span className="text-xl font-black border-2 border-black px-4 py-1 rounded">(أصـــــل)</span>
            )}
        </div>
      </div>

      {/* Info block */}
      <div className="border-2 border-black flex justify-between p-2 mb-3 font-bold text-sm rounded-sm text-right">
         <div className="flex-1 pr-2 space-y-2">
             <div className="flex justify-between border-b pb-1 border-gray-300">
                 <span>العميل/المورد:</span>
                 <span className="font-extrabold">{show('customerName') ? data.customerName : ''}</span>
             </div>
             <div className="flex justify-between border-b pb-1 border-gray-300">
                 <span>اسم السائق:</span>
                 <span className="font-extrabold">{show('driverName') ? data.driverName : ''}</span>
             </div>
             <div className="flex justify-between border-b pb-1 border-gray-300">
                 <span>الشاحنة :</span>
                 <span className="font-extrabold">{show('vehicleType') ? data.vehicleType : ''}</span>
             </div>
             <div className="flex justify-between">
                 <span>رقم السيارة :</span>
                 <span className="font-extrabold text-lg">{show('vehicleNo') ? formatNum(data.vehicleNo) : ''}</span>
             </div>
         </div>
         <div className="w-8"></div> {/* Spacer */}
         <div className="flex-1 pr-2 space-y-2 pl-2">
             <div className="flex justify-between border-b pb-1 border-gray-300">
                 <span>الصنف :</span>
                 <span className="font-extrabold">{show('item') ? data.item : ''}</span>
             </div>
             <div className="flex justify-between border-b pb-1 border-gray-300">
                 <span>رقم المقطورة :</span>
                 <span className="font-extrabold text-lg">{show('trailerNo') ? formatNum(data.trailerNo) : ''}</span>
             </div>
             <div className="flex justify-between">
                 <span>سعر الوزنة :</span>
                 <span className="font-extrabold">{show('price') ? `${formatNum(data.price)} جنيهاً` : ''}</span>
             </div>
         </div>
      </div>

      {/* Table */}
      <div className="border-2 border-black font-bold text-center mb-3 rounded-sm">
         {/* Table Header */}
         <div className="flex border-b-2 border-black bg-gray-200 text-sm">
            <div className="w-[60px] py-2 border-l-2 border-black"></div>
            <div className="flex-1 py-2 border-l-2 border-black">الوزن الأول</div>
            <div className="flex-1 py-2 border-l-2 border-black">الوزن الثانى</div>
            <div className="w-[100px] py-2 bg-gray-200 text-base font-black">الصافى</div>
         </div>
         {/* Weight Row */}
         <div className="flex border-b-2 border-black items-center">
            <div className="w-[60px] py-2 border-l-2 border-black text-sm">الوزن</div>
            <div className="flex-1 py-2 border-l-2 border-black text-xl">{show('tareWeight') ? formatNum(data.tareWeight) : ''}</div>
            <div className="flex-1 py-2 border-l-2 border-black text-xl">{show('grossWeight') ? formatNum(data.grossWeight) : ''}</div>
            <div className="w-[100px] py-2 text-2xl font-black tracking-wider bg-gray-100">{show('netWeight') ? formatNum(data.netWeight) : ''}</div>
         </div>
         {/* Time Row */}
         <div className="flex text-xs items-center">
            <div className="w-[60px] py-2 border-l-2 border-black font-bold">الوقت</div>
            <div className="flex-1 py-2 border-l-2 border-black text-xs font-bold" dir="ltr">{formatD(entryDate, data.fieldVisibility?.entryDate ?? true)} <br/> {formatT(entryDate, data.fieldVisibility?.entryDate ?? true)}</div>
            <div className="flex-1 py-2 border-l-2 border-black text-xs font-bold" dir="ltr">{formatD(exitDate, data.fieldVisibility?.exitDate ?? true)} <br/> {formatT(exitDate, data.fieldVisibility?.exitDate ?? true)}</div>
            <div className="w-[100px] py-2 text-base font-black bg-gray-100">كجم</div>
         </div>
      </div>

      {/* Footer */}
      <div className="flex justify-between font-bold px-2 text-sm mt-3 mb-2">
         <div className="text-right flex flex-col gap-1">
             <span className="text-base border-b-2 border-black pb-1 inline-block w-40">ملاحظات :</span>
             <span className="font-semibold text-sm">{show('notes') ? data.notes : ''}</span>
         </div>
         <div className="text-center flex gap-12 justify-end items-end pb-2">
             <p className="border-b-2 border-black pb-1 w-32 border-dashed">المشغل: {show('operatorName') ? data.operatorName : ''}</p>
             <p className="border-b-2 border-black pb-1 w-32 border-dashed">اعتماد</p>
         </div>
      </div>

    </div>
  );
};

const CustomTemsahTemplate = ({ data }: Props) => {
  const fontClass = data.textFont || 'font-cairo';

  return (
    <div className={`bg-white w-[794px] text-black ${fontClass} mx-auto border border-slate-200 shadow-xl flex flex-col`} dir="rtl">

      <TicketBlock data={data} isCopy={false} />

      <div className="relative w-full flex items-center justify-center my-1">
        <div className="absolute w-full border-t-2 border-dashed border-gray-400"></div>
        <span className="bg-white px-2 text-gray-500 text-xl z-10 mx-auto">✂</span>
      </div>

      <TicketBlock data={data} isCopy={true} />

    </div>
  );
};

export default CustomTemsahTemplate;
