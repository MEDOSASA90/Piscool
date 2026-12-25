import React from 'react';
import type { TicketData } from '../../piscool/types';
import { fmtNum } from '../../piscool/format';

interface TemplateProps {
  data: TicketData;
}

const TicketBlock = ({ data }: TemplateProps) => {
    const { fieldVisibility: vis } = data;

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        // Using sv-SE gives YYYY-MM-DD which is easy to replace
        if (data.dateNumberStyle === 'arabic') return new Intl.DateTimeFormat('ar-EG-u-nu-arab', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(dateString));
        return new Intl.DateTimeFormat('sv-SE').format(new Date(dateString)).replace(/-/g, '/');
    };

    const formatTimePart = (dateString: string, part: 'time' | 'period') => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);

            // Format to "02:41 PM" or "02:41 م" using Latin numerals
            const timeRaw = new Intl.DateTimeFormat(data.timeNumberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'ar-EG-u-nu-latn', {
                hour: '2-digit', minute: '2-digit', hour12: true
            }).format(date);

            const isAM = timeRaw.includes('ص') || timeRaw.includes('AM');
            const period = isAM ? 'ص' : 'م';
            const time = timeRaw.replace(/ص|م|AM|PM/gi, '').trim();

            return part === 'time' ? time : period;
        } catch {
            return '';
        }
    };

    const formatNumber = (num: number | string) => fmtNum(data, num);

    const rows = [
        {
            rightLabel: "رقم السيارة", rightValue: data.vehicleNo,
            leftLabel: "المقطورة", leftValue: data.trailerNo || 'لا يوجد',
            isDate: false,
            keys: ['vehicleNo', 'trailerNo']
        },
        {
            rightLabel: "الوزنة الأولى", rightValue: data.tareWeight,
            leftLabel: "تاريخ الوزن الأول", leftValue: data.entryDate,
            isDate: true,
            keys: ['tareWeight', 'entryDate']
        },
        {
            rightLabel: "الوزنة الثانية", rightValue: data.grossWeight,
            leftLabel: "تاريخ الوزن الثاني", leftValue: data.exitDate,
            isDate: true,
            keys: ['grossWeight', 'exitDate']
        },
        {
            rightLabel: "صافي الحمولة", rightValue: data.netWeight,
            leftLabel: "المشغل", leftValue: data.operatorName,
            isDate: false,
            keys: ['netWeight', 'operatorName']
        },
        {
            rightLabel: "عميل / مورد", rightValue: data.customerName || '',
            leftLabel: "سعر الوزنة", leftValue: `${data.price} جنيهاً`,
            isDate: false,
            keys: ['customerName', 'price']
        }
    ];

    return (
        <div className="text-black font-semibold" style={{ direction: 'rtl', lineHeight: '2' }}>
            <div className="flex justify-between items-start border-b-2 border-dashed border-black pb-3 mb-3">
                <div className="text-right">
                    <p className="font-black text-2xl mb-1">{vis?.weighbridgeName !== false ? data.weighbridgeName : '\u00A0'}</p>
                    <p className="text-lg font-bold">{vis?.companyName !== false ? data.companyName : '\u00A0'}</p>
                </div>
                <div className="text-left">
                    <p className="text-xl font-bold">المسلسل : {vis?.ticketNo !== false ? data.ticketNo : ''}</p>
                </div>
            </div>

            <div className="grid grid-cols-[auto_1fr_0.2fr_auto_auto_auto_auto] gap-x-2 gap-y-1 items-baseline text-lg">
                {rows.map((row, index) => {
                    const showRight = vis?.[row.keys[0] as keyof typeof vis] !== false;
                    const showLeft = vis?.[row.keys[1] as keyof typeof vis] !== false;

                    return (
                        <React.Fragment key={index}>
                            {/* Right Side — labels left-aligned so every colon
                                sits on one vertical line, values after it */}
                            <div className="whitespace-nowrap font-bold text-gray-800 text-left">{row.rightLabel}:</div>
                            <div className="font-black text-right">
                                {showRight ? (
                                    ['tareWeight', 'grossWeight', 'netWeight'].includes(row.keys[0] ?? '')
                                        ? <>{formatNumber(row.rightValue as number | string)} <span className="text-gray-800 font-bold ml-1">كجم</span></>
                                        : row.rightValue
                                ) : '\u00A0'}
                            </div>

                            {/* Spacer */}
                            <div />

                            {/* Left Side */}
                            <div className="whitespace-nowrap font-bold text-gray-800 text-left">{row.leftLabel}:</div>
                            {row.isDate ? (
                                <>
                                    {/* Fixed grid columns shared by both date rows:
                                        time right-aligned, ص/م centered, date
                                        right-aligned — each part exactly under
                                        the one above it, on one vertical line */}
                                    <div className="font-black text-right whitespace-nowrap">{showLeft ? formatTimePart(row.leftValue as string, 'time') : '\u00A0'}</div>
                                    <div className="font-bold text-center whitespace-nowrap">{showLeft ? formatTimePart(row.leftValue as string, 'period') : '\u00A0'}</div>
                                    <div className="font-bold text-right whitespace-nowrap">{showLeft && formatDate(row.leftValue as string) ? `- ${formatDate(row.leftValue as string)}` : '\u00A0'}</div>
                                </>
                            ) : (
                                <div className="font-black col-span-3 text-right">{showLeft ? row.leftValue : '\u00A0'}</div>
                            )}
                        </React.Fragment>
                    );
                })}
            </div>

            <div className="flex justify-between items-center border-t-2 border-dashed border-black pt-3 mt-3 text-xl font-bold">
                <p>نوع السيارة: {vis?.vehicleType !== false ? data.vehicleType : ''}</p>
            </div>
        </div>
    );
};


const OfficialTemplate3 = ({ data }: TemplateProps) => {
    return (
        <div className="bg-white p-6 max-w-4xl mx-auto space-y-4">
            <TicketBlock data={data} />
            <div className="my-6 flex items-center gap-2" aria-hidden="true">
                <span className="font-bold text-xl leading-none">✂</span>
                <span className="flex-1 border-t-4 border-dashed border-black opacity-50" />
            </div>
            <TicketBlock data={data} />
        </div>
    );
};

export default OfficialTemplate3;
