import { TemplateId } from './types';
import type { TicketData, FieldVisibility } from './types';

export const DEFAULT_VISIBILITY: FieldVisibility = {
  weighbridgeName: true,
  companyName: true,
  ticketNo: true,
  vehicleNo: true,
  trailerNo: true,
  customerName: true,
  item: true,
  grossWeight: true,
  tareWeight: true,
  netWeight: true,
  entryDate: true,
  exitDate: true,
  printDate: true,
  driverName: true,
  vehicleType: true,
  notes: true,
  operatorName: true,
  price: true,
};


export const DEFAULT_TICKET_DATA: Omit<TicketData, 'id'> = {
  entityName: '',
  ticketNo: '1',
  weighbridgeName: 'ميزان بسكول',
  companyName: '',
  vehicleNo: '',
  trailerNo: '',
  customerName: '',
  item: '',
  grossWeight: 0,
  tareWeight: 0,
  netWeight: 0,
  entryDate: '',
  exitDate: '',
  printDate: '',
  template: TemplateId.Official3,
  fieldVisibility: DEFAULT_VISIBILITY,
  driverName: '',
  vehicleType: '١/٢ نقل',
  notes: '',
  operatorName: 'موظف الميزان',
  price: 0,
  textFont: 'font-arial',
};

// Only these templates carry «تاريخ الطباعة» on the ticket, so the editor
// shows the print-date field only while one of them is selected.
export const PRINT_DATE_TEMPLATE_IDS: TemplateId[] = [
  TemplateId.Primary1,
  TemplateId.RedaShanab,
  TemplateId.ElTemsah,
  TemplateId.ElRefaey,
];

// Fields a template never prints, so the editor hides their inputs while
// that template is selected (the saved values are kept and come back when
// another template is picked). Every other template prints every field.
// صورة رسمية 3 has no driver, item, or notes line.
export const TEMPLATE_UNUSED_FIELDS: Partial<Record<TemplateId, (keyof FieldVisibility)[]>> = {
  [TemplateId.Official3]: ['driverName', 'item', 'notes'],
};

export const TEMPLATES = [
  { id: TemplateId.Official, name: 'صورة رسمية' },
  { id: TemplateId.Official2, name: 'صورة رسمية 2' },
  { id: TemplateId.Official3, name: 'صورة رسمية 3' },
  { id: TemplateId.Primary1, name: 'أساسي ١' },
  { id: TemplateId.Primary2, name: 'أساسي ٢' },
  { id: TemplateId.Modern, name: 'تصميم حديث' },
  { id: TemplateId.Classic, name: 'تصميم كلاسيكي' },
  { id: TemplateId.Grid, name: 'تصميم شبكي' },
  { id: TemplateId.Thermal, name: 'طابعة حرارية' },
  { id: TemplateId.Minimalist, name: 'بطاقة بسيطة' },
  { id: TemplateId.DarkMode, name: 'داكن فاخر' },
  { id: TemplateId.BankStyle, name: 'رسمي بنكي' },
  { id: TemplateId.BoardingPass, name: 'تذكرة صعود' },
  { id: TemplateId.EcoAgri, name: 'زراعي / بيئي' },
  { id: TemplateId.BoldTypographic, name: 'أرقام ضخمة' },
  { id: TemplateId.RetroStamped, name: 'صناعي تراثي' },
  { id: TemplateId.GeometricBlock, name: 'مكعبات هندسية' },
  { id: TemplateId.LogisticsTag, name: 'ملصق شحن' },
  { id: TemplateId.Arinco, name: 'أرينكو' },
  { id: TemplateId.RedaShanab, name: 'رضا شنب' },
  { id: TemplateId.ElTemsah, name: 'التمساح' },
  { id: TemplateId.AbuTarek, name: 'أبو طارق' },
  { id: TemplateId.ElRefaey, name: 'ال رفاعي' },
];
