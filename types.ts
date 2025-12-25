
export enum MaterialType {
  PLA = 'PLA',
  ABS = 'ABS',
  PETG = 'PETG',
  TPU = 'TPU',
  RESIN = 'Resin',
  OTHER = 'Other'
}

export type Language = 'ar' | 'en';

export interface AppSettings {
  materialPrices: Record<string, number>;
  materialDensities: Record<string, number>; // g/cm³
  electricityPerHour: number;
  maintenancePerHour: number;
  laborPerJob: number;
  markupPercentage: number;
  currency: string;
  language: Language;
}

export interface PrintJob {
  id: string;
  name: string;
  materialType: MaterialType;
  weight: number;
  timeHours: number;
  timeMinutes: number;
  width: number;
  height: number;
  depth: number;
  infill: number; // Percentage
  imageUrl?: string;
  createdAt: string;
}

export interface CostBreakdown {
  materialCost: number;
  electricityCost: number;
  maintenanceCost: number;
  laborCost: number;
  subtotal: number;
  profit: number;
  totalPrice: number;
}
