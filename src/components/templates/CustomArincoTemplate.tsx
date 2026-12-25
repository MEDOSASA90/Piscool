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
    <div className="px-6 py-4 flex flex-col justify-between min-h-[450px] relative">
      {isCopy ? (
         <span className="absolute left-6 top-6 text-xl font-black text-gray-500 border-2 border-gray-500 px-4 py-1 rounded">(صـــورة)</span>
      ) : (
         <span className="absolute left-6 top-6 text-xl font-black border-2 border-black px-4 py-1 rounded">(أصـــــل)</span>
      )}

      {/* Header */}
      <div className="text-center mb-4">
        <h1 className="text-3xl font-black mb-1">{show('weighbridgeName') ? data.weighbridgeName : '\u00A0'}</h1>
        <p className="text-lg font-bold border-b-2 border-black pb-2 mx-8">
          {show('companyName') ? data.companyName : '\u00A0'}
        </p>
      </div>

      {/* Top Details */}
      <div className="flex justify-between items-center mb-4 px-4">
        <div className="flex gap-16 text-base font-bold">
          <div className="flex gap-4">
            <span>رقم السيارة:</span>
            <span>{show('vehicleNo') ? formatNum(data.vehicleNo) : ''}</span>
          </div>
          <div className="flex gap-4">
            <span>نوع السيارة:</span>
            <span>{show('vehicleType') ? data.vehicleType : ''}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-start mb-4 px-4">
        <div className="flex gap-6 text-base font-bold">
          <span>قيمة الوزن:</span>
          <span>{show('price') ? `${formatNum(data.price)} جنيهاً` : ''}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-10 gap-y-2 mb-4 px-4 text-base font-bold">
        <span>المسلسل: {show('ticketNo') ? formatNum(data.ticketNo) : ''}</span>
        <span>العميل: {show('customerName') ? data.customerName : ''}</span>
        <span>الصنف: {show('item') ? data.item : ''}</span>
        <span>المقطورة: {show('trailerNo') ? formatNum(data.trailerNo) : ''}</span>
        <span>السائق: {show('driverName') ? data.driverName : ''}</span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-2 gap-4 px-4 flex-1">
        {/* Right side (Weights) - Since dir is rtl, this is visual right */}
        <div className="space-y-4 text-xl font-extrabold mt-2">
          <div className="flex justify-start items-center">
            <span className="w-20">القائم:</span>
            <span className="text-2xl">{show('grossWeight') ? `${formatNum(data.grossWeight)} كجم` : ''}</span>
          </div>
          <div className="flex justify-start items-center">
            <span className="w-20">الفارغ:</span>
            <span className="text-2xl">{show('tareWeight') ? `${formatNum(data.tareWeight)} كجم` : ''}</span>
          </div>
          <div className="flex justify-start items-center">
            <span className="w-20">الصافي:</span>
            <span className="text-2xl">{show('netWeight') ? `${formatNum(data.netWeight)} كجم` : ''}</span>
          </div>
        </div>

        {/* Left side (Dates) */}
        <div className="space-y-4 text-lg font-bold flex flex-col justify-center border-r-2 border-black pr-6 pl-2">
          {/* Header for dates */}
          <div className="flex justify-between w-full mb-1 opacity-70 text-sm">
            <span>تاريخ</span>
            <span>وقت</span>
          </div>

          <div className="flex flex-col gap-1">
              <span className="w-full border-b border-gray-400 text-sm">الدخول:</span>
              <div className="flex justify-between items-center w-full pb-1">
                <span className="text-center">{formatD(entryDate, data.fieldVisibility?.entryDate ?? true)}</span>
                <span className="text-left" dir="ltr">{formatT(entryDate, data.fieldVisibility?.entryDate ?? true)}</span>
              </div>
          </div>

          <div className="flex flex-col gap-1">
              <span className="w-full border-b border-gray-400 text-sm">الخروج:</span>
              <div className="flex justify-between items-center w-full">
                <span className="text-center">{formatD(exitDate, data.fieldVisibility?.exitDate ?? true)}</span>
                <span className="text-left" dir="ltr">{formatT(exitDate, data.fieldVisibility?.exitDate ?? true)}</span>
              </div>
          </div>
        </div>
      </div>

      {/* Footer / Notes */}
      <div className="mt-4 text-base font-bold pt-3 border-t-2 border-black flex justify-between px-4">
          <span>ملاحظات : {show('notes') ? data.notes : ''}</span>
          <span>المشغل : {show('operatorName') ? data.operatorName : ''}</span>
      </div>
    </div>
  );
};

const CustomArincoTemplate = ({ data }: Props) => {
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

export default CustomArincoTemplate;
