import React from 'react';
import type { TicketData, FieldVisibility } from '../../piscool/types';
import { fmtNum, fmtDate, fmtTime } from '../../piscool/format';

interface TemplateProps {
  data: TicketData;
}

const TicketBlock = ({ data }: TemplateProps) => {
    const { fieldVisibility: vis } = data;
    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const datePart = fmtDate(data, dateString);
        const timePart = fmtTime(data, dateString);

        return `${timePart}-${datePart}`;
    };

    const rows: {
        right: { key: keyof FieldVisibility, label: string, value: string },
        left: { key: keyof FieldVisibility, label: string, value: string }
    }[] = [
        {
            right: { key: 'vehicleNo', label: 'رقم السيارة', value: data.vehicleNo },
            left: { key: 'trailerNo', label: 'المقطورة', value: data.trailerNo }
        },
        {
            right: { key: 'tareWeight', label: 'الوزنة الأولى', value: `${fmtNum(data, data.tareWeight)} كجم` },
            left: { key: 'entryDate', label: 'تاريخ الوزن الأول', value: formatDate(data.entryDate) }
        },
        {
            right: { key: 'grossWeight', label: 'الوزنة الثانية', value: `${fmtNum(data, data.grossWeight)} كجم` },
            left: { key: 'exitDate', label: 'تاريخ الوزن الثاني', value: formatDate(data.exitDate) }
        },
        {
            right: { key: 'netWeight', label: 'صافي الحمولة', value: `${fmtNum(data, data.netWeight)} كجم` },
            left: { key: 'operatorName', label: 'المشغل', value: data.operatorName }
        },
        {
            right: { key: 'customerName', label: 'عميل / مورد', value: data.customerName },
            left: { key: 'price', label: 'سعر الوزنة', value: `${fmtNum(data, data.price)} جنيهاً` }
        },
        {
            right: { key: 'item', label: 'الصنف', value: data.item },
            left: { key: 'driverName', label: 'السائق', value: data.driverName }
        },
        {
            right: { key: 'notes', label: 'ملاحظات', value: data.notes },
            left: { key: 'vehicleType', label: 'نوع السيارة', value: data.vehicleType }
        }
    ];

    return (
        <div className="text-black text-[11px]" style={{ direction: 'rtl', lineHeight: '1.6' }}>
            <div className="grid grid-cols-2 gap-x-4 border-b-2 border-dashed border-black pb-1 mb-1">
                <div className="text-right">
                    <p className="font-bold text-xs">{vis?.weighbridgeName !== false ? data.weighbridgeName : '\u00A0'}</p>
                    <p>{vis?.companyName !== false ? data.companyName : '\u00A0'}</p>
                </div>
                <div className="text-left">
                    <p>المسلسل : {vis?.ticketNo !== false ? data.ticketNo : ''}</p>
                </div>
            </div>

            <div className="grid grid-cols-[auto_auto_1fr_auto_auto] gap-x-2 items-baseline">
                {rows.map((row, index) => {
                    const showRight = vis?.[row.right.key] !== false;
                    const showLeft = vis?.[row.left.key] !== false;

                    return (
                        <React.Fragment key={index}>
                            {/* Right side block */}
                            <div className="whitespace-nowrap">{row.right.label}:</div>
                            <div className="font-semibold">{showRight ? row.right.value : ''}</div>

                            {/* Spacer */}
                            <div />

                            {/* Left side block */}
                            <div className="whitespace-nowrap">{row.left.label}:</div>
                            <div className="font-semibold">{showLeft ? row.left.value : ''}</div>
                        </React.Fragment>
                    );
                })}
            </div>

            <div className="border-t-2 border-dashed border-black pt-1 mt-1" />
        </div>
    );
};

const PrimaryTemplate2 = ({ data }: TemplateProps) => {
    return (
        <div className="bg-white p-3 max-w-3xl mx-auto space-y-2">
            <TicketBlock data={data} />
            <hr className="border-t-2 border-dashed border-black my-2" />
            <TicketBlock data={data} />
        </div>
    );
};

export default PrimaryTemplate2;
