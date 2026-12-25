import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDate, fmtTime } from '../../piscool/format';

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

  return (
    <div className="p-4 py-6 flex flex-col justify-between min-h-[450px] relative font-bold bg-white">
      {isCopy ? (
         <span className="absolute right-6 top-6 text-sm font-black text-gray-500 border-2 border-gray-500 px-3 py-1 rounded">(صـــورة)</span>
      ) : (
         <span className="absolute right-6 top-6 text-sm font-black border-2 border-black px-3 py-1 rounded">(أصـــــل)</span>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="w-1/3"></div> {/* Spacer for balance */}
        <div className="w-1/3 text-center">
          <h1 className="text-3xl font-extrabold mb-1">{show('weighbridgeName') ? data.weighbridgeName : '\u00A0'}</h1>
          <p className="text-sm">{show('companyName') ? data.companyName : '\u00A0'}</p>
        </div>
        <div className="w-1/3 flex flex-col items-center justify-center mt-2 mb-2">
           <div className="border-2 border-black flex flex-col items-center">
              <span className="text-xs bg-gray-100 w-full text-center border-b-2 border-black py-1 px-4">رقم التذكرة</span>
              <span className="text-2xl font-black py-1 px-4 tracking-widest">{show('ticketNo') ? formatNum(data.ticketNo) : ''}</span>
           </div>
        </div>
      </div>

      <div className="space-y-3 flex-1 px-4">
         {/* Details Grid */}
         <div className="grid grid-cols-3 gap-6">
             <div className="col-span-1 flex border-2 border-black h-12">
                 <div className="w-24 bg-gray-100 flex items-center justify-center border-l-2 border-black text-sm">رقم السيارة</div>
                 <div className="flex-1 bg-white flex items-center justify-center text-xl font-black">{show('vehicleNo') ? formatNum(data.vehicleNo) : ''}</div>
             </div>
             <div className="col-span-1 flex border-2 border-black h-12">
                 <div className="w-20 bg-gray-100 flex items-center justify-center border-l-2 border-black text-sm">نوع السيارة</div>
                 <div className="flex-1 bg-white flex items-center justify-center text-base">{show('vehicleType') ? data.vehicleType : ''}</div>
             </div>
             <div className="col-span-1 flex border-2 border-black h-12">
                 <div className="w-24 bg-gray-100 flex items-center justify-center border-l-2 border-black text-sm">سعر الوزنة</div>
                 <div className="flex-1 bg-white flex items-center justify-center text-xl font-bold">{show('price') ? `${formatNum(data.price)} جنيهاً` : ''}</div>
             </div>
         </div>

         <div className="flex border-2 border-black h-12">
             <div className="w-32 bg-gray-100 flex items-center justify-center border-l-2 border-black text-sm">اســم العميـــل</div>
             <div className="flex-1 bg-white flex items-center justify-start px-4 text-lg">{show('customerName') ? data.customerName : ''}</div>
         </div>

         <div className="flex border-2 border-black h-12">
             <div className="w-32 bg-gray-100 flex items-center justify-center border-l-2 border-black text-sm">نوع البضــاعة</div>
             <div className="flex-1 bg-white flex items-center justify-start px-4 text-lg">{show('item') ? data.item : ''}</div>
         </div>

         <div className="grid grid-cols-2 gap-6">
             <div className="flex border-2 border-black h-12">
                 <div className="w-32 bg-gray-100 flex items-center justify-center border-l-2 border-black text-sm">رقم المقطورة</div>
                 <div className="flex-1 bg-white flex items-center justify-center text-lg">{show('trailerNo') ? formatNum(data.trailerNo) : ''}</div>
             </div>
             <div className="flex border-2 border-black h-12">
                 <div className="w-32 bg-gray-100 flex items-center justify-center border-l-2 border-black text-sm">اسم السائق</div>
                 <div className="flex-1 bg-white flex items-center justify-center text-lg">{show('driverName') ? data.driverName : ''}</div>
             </div>
         </div>

         {/* Weights Table */}
         <div className="mt-6 border-2 border-black flex flex-col">
            <div className="flex border-b-2 border-black bg-gray-100 h-12">
               <div className="w-40 flex items-center justify-center border-l-2 border-black text-sm">الوزنة الاولى</div>
               <div className="flex-1 font-black text-2xl flex items-center justify-center border-l-2 border-black bg-gray-300">{show('tareWeight') ? `${formatNum(data.tareWeight)} كجم` : ''}</div>
               <div className="w-32 flex items-center justify-center border-l-2 border-black text-sm" dir="ltr">{formatD(entryDate, data.fieldVisibility?.entryDate ?? true)}</div>
               <div className="w-24 flex items-center justify-center text-sm" dir="ltr">{formatT(entryDate, data.fieldVisibility?.entryDate ?? true)}</div>
            </div>
            <div className="flex border-b-2 border-black bg-gray-100 h-12">
               <div className="w-40 flex items-center justify-center border-l-2 border-black text-sm">الوزنة الثانية</div>
               <div className="flex-1 font-black text-2xl flex items-center justify-center border-l-2 border-black bg-gray-300">{show('grossWeight') ? `${formatNum(data.grossWeight)} كجم` : ''}</div>
               <div className="w-32 flex items-center justify-center border-l-2 border-black text-sm" dir="ltr">{formatD(exitDate, data.fieldVisibility?.exitDate ?? true)}</div>
               <div className="w-24 flex items-center justify-center text-sm" dir="ltr">{formatT(exitDate, data.fieldVisibility?.exitDate ?? true)}</div>
            </div>
            <div className="flex bg-gray-100 h-14">
               <div className="w-40 flex items-center justify-center border-l-2 border-black text-xl font-black">الصــــافى</div>
               <div className="flex-1 relative font-black text-4xl flex items-center justify-center bg-gray-400 tracking-wider text-black border-l-2 border-black">
                 {show('netWeight') ? formatNum(data.netWeight) : ''}
                 <span className="absolute left-6 text-sm font-bold">كجم</span>
               </div>
               <div className="w-[224px] flex items-center justify-center text-base font-bold text-gray-500 bg-gray-200">
                 الوقت / التاريخ
               </div>
            </div>
         </div>
      </div>

      <div className="mt-6 border-t-2 border-black pt-4 flex justify-between text-base px-4">
          <span>ملاحظات إضافية : {show('notes') ? data.notes : ''}</span>
          <span>المشغل : {show('operatorName') ? data.operatorName : ''}</span>
      </div>
    </div>
  );
};

const CustomTarekTemplate = ({ data }: Props) => {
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

export default CustomTarekTemplate;
