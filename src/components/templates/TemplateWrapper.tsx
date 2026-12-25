import React from 'react';
import { TemplateId } from '../../piscool/types';
import type { TicketData } from '../../piscool/types';

import ClassicTemplate from './ClassicTemplate';
import GridTemplate from './GridTemplate';
import ModernTemplate from './ModernTemplate';
import OfficialTemplate from './OfficialTemplate';
import OfficialTemplate2 from './OfficialTemplate2';
import OfficialTemplate3 from './OfficialTemplate3';
import PrimaryTemplate1 from './PrimaryTemplate1';
import PrimaryTemplate2 from './PrimaryTemplate2';

import ThermalTemplate from './ThermalTemplate';
import MinimalistTemplate from './MinimalistTemplate';
import DarkModeTemplate from './DarkModeTemplate';
import BankStyleTemplate from './BankStyleTemplate';
import BoardingPassTemplate from './BoardingPassTemplate';
import EcoAgriTemplate from './EcoAgriTemplate';
import BoldTypographicTemplate from './BoldTypographicTemplate';
import RetroStampedTemplate from './RetroStampedTemplate';
import GeometricBlockTemplate from './GeometricBlockTemplate';
import LogisticsTagTemplate from './LogisticsTagTemplate';
import CustomArincoTemplate from './CustomArincoTemplate';
import CustomRedaTemplate from './CustomRedaTemplate';
import CustomTemsahTemplate from './CustomTemsahTemplate';
import CustomTarekTemplate from './CustomTarekTemplate';
import CustomRefaeyTemplate from './CustomRefaeyTemplate';

interface TemplateWrapperProps {
  data: TicketData;
  templateId: TemplateId;
}

const TemplateComponents = {
  [TemplateId.Classic]: ClassicTemplate,
  [TemplateId.Modern]: ModernTemplate,
  [TemplateId.Grid]: GridTemplate,
  [TemplateId.Official]: OfficialTemplate,
  [TemplateId.Official2]: OfficialTemplate2,
  [TemplateId.Official3]: OfficialTemplate3,
  [TemplateId.Primary1]: PrimaryTemplate1,
  [TemplateId.Primary2]: PrimaryTemplate2,
  [TemplateId.Thermal]: ThermalTemplate,
  [TemplateId.Minimalist]: MinimalistTemplate,
  [TemplateId.DarkMode]: DarkModeTemplate,
  [TemplateId.BankStyle]: BankStyleTemplate,
  [TemplateId.BoardingPass]: BoardingPassTemplate,
  [TemplateId.EcoAgri]: EcoAgriTemplate,
  [TemplateId.BoldTypographic]: BoldTypographicTemplate,
  [TemplateId.RetroStamped]: RetroStampedTemplate,
  [TemplateId.GeometricBlock]: GeometricBlockTemplate,
  [TemplateId.LogisticsTag]: LogisticsTagTemplate,
  [TemplateId.Arinco]: CustomArincoTemplate,
  [TemplateId.RedaShanab]: CustomRedaTemplate,
  [TemplateId.ElTemsah]: CustomTemsahTemplate,
  [TemplateId.AbuTarek]: CustomTarekTemplate,
  [TemplateId.ElRefaey]: CustomRefaeyTemplate,
};

// Error Boundary Component
interface TemplateErrorBoundaryProps {
  children: React.ReactNode;
}

interface TemplateErrorBoundaryState {
  hasError: boolean;
}

class TemplateErrorBoundary extends React.Component<TemplateErrorBoundaryProps, TemplateErrorBoundaryState> {
  override state: TemplateErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(_error: Error): TemplateErrorBoundaryState {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // You can also log the error to an error reporting service
    console.error("Template rendering error:", error, errorInfo);
  }

  override componentDidUpdate(prevProps: TemplateErrorBoundaryProps) {
    // Reset the error state when the children change
    if (this.props.children !== prevProps.children) {
      this.setState({ hasError: false });
    }
  }

  override render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">خطأ!</strong>
          <span className="block sm:inline"> حدث خطأ أثناء عرض المعاينة.</span>
        </div>
      );
    }

    return this.props.children;
  }
}


const TemplateWrapper = ({ data, templateId }: TemplateWrapperProps) => {
  const TemplateComponent = TemplateComponents[templateId] || OfficialTemplate3;

  // Use a key to force re-mounting the boundary when data changes, if needed
  const key = `${templateId}-${data.id}`;

  const lang = data.numberStyle === 'arabic' ? 'ar-EG-u-nu-arab' : 'en-US';

  const formatNum = (value: number | string | undefined | null) => {
    if (value === undefined || value === null) return '';
    if (typeof value === 'number') {
      return value.toLocaleString(lang, { useGrouping: false });
    }
    if (typeof value === 'string' && /^[0-9]+(\.[0-9]+)?$/.test(value)) {
      return Number(value).toLocaleString(lang, { useGrouping: false });
    }
    return value;
  };

  // The printed إجمالي is always الفارغ + الصافي when both are set, so
  // the preview and every client export agree with the editor even if a
  // saved grossWeight is stale.
  const grossTotal =
    data.tareWeight > 0 && data.netWeight > 0
      ? data.tareWeight + data.netWeight
      : data.grossWeight;

  const processedData = {
    ...data,
    grossWeight: formatNum(grossTotal),
    tareWeight: formatNum(data.tareWeight),
    netWeight: formatNum(data.netWeight),
    price: formatNum(data.price),
    ticketNo: formatNum(data.ticketNo),
    vehicleNo: formatNum(data.vehicleNo),
    trailerNo: formatNum(data.trailerNo),
  } as unknown as TicketData;

  const customTemplates = [
    TemplateId.Arinco, TemplateId.RedaShanab, TemplateId.ElTemsah,
    TemplateId.AbuTarek, TemplateId.ElRefaey
  ];
  const isCustom = customTemplates.includes(templateId);

  // Custom templates handle their own formatting and font classes internally
  const dataToPass = isCustom ? { ...data, grossWeight: grossTotal } : processedData;
  const fontClass = data.textFont || '';

  return (
    <TemplateErrorBoundary key={key}>
      <div className={!isCustom && fontClass ? fontClass : fontClass} dir="rtl">
        <TemplateComponent data={dataToPass} />
      </div>
    </TemplateErrorBoundary>
  );
};

export default TemplateWrapper;
