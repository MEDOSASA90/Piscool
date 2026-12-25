export enum TemplateId {
  Classic = 'classic',
  Modern = 'modern',
  Grid = 'grid',
  Official = 'official',
  Official2 = 'official2',
  Official3 = 'official3',
  Primary1 = 'primary1',
  Primary2 = 'primary2',
  Thermal = 'thermal',
  Minimalist = 'minimalist',
  DarkMode = 'darkmode',
  BankStyle = 'bankstyle',
  BoardingPass = 'boardingpass',
  EcoAgri = 'ecoagri',
  BoldTypographic = 'boldtypographic',
  RetroStamped = 'retrostamped',
  GeometricBlock = 'geometricblock',
  LogisticsTag = 'logisticstag',
  Arinco = 'arinco',
  RedaShanab = 'redashanab',
  ElTemsah = 'eltemsah',
  AbuTarek = 'abutarek',
  ElRefaey = 'elrefaey',
}

export interface FieldVisibility {
  weighbridgeName: boolean;
  companyName: boolean;
  ticketNo: boolean;
  vehicleNo: boolean;
  trailerNo: boolean;
  customerName: boolean;
  item: boolean;
  grossWeight: boolean;
  tareWeight: boolean;
  netWeight: boolean;
  entryDate: boolean;
  exitDate: boolean;
  printDate: boolean;
  driverName: boolean;
  vehicleType: boolean;
  notes: boolean;
  operatorName: boolean;
  price: boolean;
}

// One row of قائمة أرقام السيارات as saved on the server: the vehicle's
// recorded empty weight (الفاضي), stuck to the last edit of that vehicle.
export interface SavedVehicle {
  entityName: string;
  vehicleNo: string;
  tareWeight: number;
  customerName: string;
  trailerNo: string;
  vehicleType: string;
  updatedAtMs: number;
}

export interface TicketData {
  id: string;
  entityName: string; // Added to associate ticket with an entity
  ticketNo: string;
  weighbridgeName: string;
  companyName: string;
  vehicleNo: string;
  trailerNo: string;
  customerName: string;
  item: string;
  grossWeight: number;
  tareWeight: number;
  netWeight: number;
  entryDate: string;
  exitDate: string;
  // Print date (تاريخ الطباعة), "YYYY-MM-DD", shown only by the templates
  // that carry that field. Optional: tickets saved before the field
  // existed have none and print today's date, as they always did.
  printDate?: string;
  template: TemplateId;
  fieldVisibility?: FieldVisibility;
  driverName: string;
  vehicleType: string;
  notes: string;
  operatorName: string;
  price: number;
  textFont?: string;
  numberStyle?: 'arabic' | 'english';
  dateNumberStyle?: 'arabic' | 'english';
  timeNumberStyle?: 'arabic' | 'english';
}
