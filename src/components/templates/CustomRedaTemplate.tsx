import type { TicketData } from '../../piscool/types';
import { fmtNum, fmtDate, fmtTime, printDateValue } from '../../piscool/format';

interface Props {
  data: TicketData;
}

const ScaleIcon = () => (
  <svg width="120" height="120" viewBox="0 0 100 100" fill="black" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 8 L30 35 L70 35 Z" fill="none" stroke="black" strokeWidth="3"/>
    <rect x="48" y="35" width="4" height="40" />
    <path d="M20 90 L80 90" stroke="black" strokeWidth="4"/>
    <path d="M40 90 L50 75 L60 90 Z" />
    <path d="M10 60 C 10 75, 40 75, 40 60 Z" fill="none" stroke="black" strokeWidth="2"/>
    <path d="M60 60 C 60 75, 90 75, 90 60 Z" fill="none" stroke="black" strokeWidth="2"/>
    <line x1="10" y1="60" x2="30" y2="35" stroke="black" strokeWidth="2"/>
    <line x1="40" y1="60" x2="30" y2="35" stroke="black" strokeWidth="2"/>
    <line x1="60" y1="60" x2="70" y2="35" stroke="black" strokeWidth="2"/>
    <line x1="90" y1="60" x2="70" y2="35" stroke="black" strokeWidth="2"/>
  </svg>
);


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
      <div className="flex justify-between items-start mb-2">
        <div className="text-right flex-1">
          <h2 className="text-lg font-bold">{show('weighbridgeName') ? data.weighbridgeName : '\u00A0'}</h2>
          <p className="text-sm font-semibold">{show('companyName') ? data.companyName : '\u00A0'}</p>
        </div>
        <div className="scale-75 origin-top-left -mt-4">
          <ScaleIcon />
        </div>
      </div>

      {/* Title block */}
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-1 text-sm w-1/3 justify-center">
          <span className="font-semibold">تاريخ الطباعة :</span>
          <span className="font-bold">{printDate}</span>
        </div>
        <div className="border-4 border-double border-black px-6 py-1 shadow-[3px_3px_0_0_rgba(0,0,0,1)] w-1/3 flex justify-center">
          <h1 className="text-xl font-black">تذكرة الــــــوزن</h1>
        </div>
        <div className="flex items-center gap-2 text-sm justify-center w-1/3">
          <span className="text-sm">رقم التذكرة</span>
          <div className="border border-black rounded-lg px-3 py-1 min-w-[70px] text-center font-bold text-base">
            {show('ticketNo') ? formatNum(data.ticketNo) : ''}
          </div>
        </div>
      </div>
      <div className="border-t border-black mb-3"></div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-y-1 gap-x-4 mb-3 text-sm font-bold px-2">
        <div className="flex">
          <span className="w-28">اســــم العميـــــل</span>
          <span>: {show('customerName') ? data.customerName || 'لا يوجد' : ''}</span>
        </div>
        <div className="flex">
          <span className="w-28">إسم الســـــائق</span>
          <span>: {show('driverName') ? data.driverName || 'لا يوجد' : ''}</span>
        </div>

        <div className="flex">
          <span className="w-28">نـــوع السيـــارة</span>
          <span>: {show('vehicleType') ? data.vehicleType || 'لا يوجد' : ''}</span>
        </div>
        <div className="flex">
          <span className="w-28">نــوع الحمــولة</span>
          <span>: {show('item') ? data.item || 'لا يوجد' : ''}</span>
        </div>

        <div className="flex">
          <span className="w-28">رقــــم السيــــارة</span>
          <span>: {show('vehicleNo') ? formatNum(data.vehicleNo) || 'لا يوجد' : ''}</span>
        </div>
        <div className="flex">
          <span className="w-28">تاريخ الدخــول</span>
          <div className="flex justify-between flex-1 pr-1">
             <span>: {formatD(entryDate, data.fieldVisibility?.entryDate ?? true)}</span>
             <span className="text-[11px]">وقت : <span dir="ltr">{formatT(entryDate, data.fieldVisibility?.entryDate ?? true)}</span></span>
          </div>
        </div>

        <div className="flex">
          <span className="w-28">رقــــم المقطــــورة</span>
          <span>: {show('trailerNo') ? formatNum(data.trailerNo) || 'لا يوجد' : ''}</span>
        </div>
        <div className="flex">
          <span className="w-28">تاريخ الخــروج</span>
          <div className="flex justify-between flex-1 pr-1">
             <span>: {formatD(exitDate, data.fieldVisibility?.exitDate ?? true)}</span>
             <span className="text-[11px]">وقت : <span dir="ltr">{formatT(exitDate, data.fieldVisibility?.exitDate ?? true)}</span></span>
          </div>
        </div>

        <div className="flex col-span-2 mt-1">
          <span className="w-28">مـــــلاحظات</span>
          <span>: {show('notes') ? data.notes || 'لا يوجد' : ''}</span>
        </div>
      </div>

      {/* Table */}
      <div className="border border-black flex flex-col mb-3 mx-4">
        <div className="flex border-b border-black text-center font-bold text-sm bg-gray-50">
          <div className="flex-1 py-1 border-l border-black">السيــــــــــــارة</div>
          <div className="w-[120px] py-1 bg-white"></div>
        </div>
        <div className="flex border-b border-black text-center font-bold text-sm bg-gray-50">
          <div className="flex-1 py-1 border-l border-black text-base">{show('tareWeight') ? `${formatNum(data.tareWeight)} كجم` : ''}</div>
          <div className="w-[120px] py-1 pr-2 text-right">الوزنــــة الاولـــــى</div>
        </div>
        <div className="flex border-b border-black text-center font-bold text-sm bg-gray-50">
          <div className="flex-1 py-1 border-l border-black text-base">{show('grossWeight') ? `${formatNum(data.grossWeight)} كجم` : ''}</div>
          <div className="w-[120px] py-1 pr-2 text-right">الوزنــــة الثانيـــــة</div>
        </div>
        <div className="flex text-center font-bold text-sm">
          <div className="flex-1 py-1 border-l border-black text-lg bg-gray-100">{show('netWeight') ? `${formatNum(data.netWeight)} كجم` : ''}</div>
          <div className="w-[120px] py-1 pr-2 text-right">صــافى الــــوزن</div>
        </div>
      </div>

      {/* Footer */}
      <div className="mx-8 pt-2 flex gap-4 text-sm pb-1 relative">
         <span className="font-bold">سعر الوزنة : {show('price') ? `${formatNum(data.price)} جنيهاً` : ''}</span>
         <span className="font-bold">المختص بالميزان : {show('operatorName') ? data.operatorName : ''}</span>
         <span>...........................</span>
         {isCopy && <span className="absolute left-0 bottom-1 font-bold text-gray-500">(صــــــورة)</span>}
         {!isCopy && <span className="absolute left-0 bottom-1 font-bold text-gray-500">(أصــــــل)</span>}
      </div>
    </div>
  );
};

const CustomRedaTemplate = ({ data }: Props) => {
  const fontClass = data.textFont || 'font-amiri';

  return (
    <div className={`bg-white w-[794px] text-black ${fontClass} mx-auto border border-slate-200 shadow-xl overflow-hidden flex flex-col`} dir="rtl">
      <TicketBlock data={data} isCopy={false} />

      <div className="relative w-full flex items-center justify-center my-1">
        <div className="absolute w-full border-t-2 border-dashed border-gray-400"></div>
        <span className="bg-white px-2 text-gray-500 text-xl z-10 mx-auto">✂</span>
      </div>

      <TicketBlock data={data} isCopy={true} />
    </div>
  );
};

export default CustomRedaTemplate;
