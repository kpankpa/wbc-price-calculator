export type Role = "admin" | "staff";

export type FabricationProduct = {
  id: string;
  name: string;
  unitCostPerCm2: number; // GHS per square cm
  active: boolean;
};

export type LargeFormatMaterial = {
  id: string;
  name: string;
  ratePerSqIn: number; // GHS per square inch
  active: boolean;
};

export type AppSettings = {
  currency: string;
  laborPercent: number; // applied on (material + screws + tyre clips)
  screwUnitPrice: number; // GHS each
  tyreClipUnitPrice: number; // GHS each
  uvPercent: number; // applied on print charge
  laminationPercent: number; // applied on print charge
  adminPin: string;
  fabricationProducts: FabricationProduct[];
  largeFormatMaterials: LargeFormatMaterial[];
};

export type FabricationInput = {
  productId: string;
  lengthCm: number;
  widthCm: number;
  screwQty: number;
  tyreClipQty: number;
  quantity: number;
};

export type FabricationResult = {
  areaCm2: number;
  materialCost: number;
  screwCost: number;
  tyreClipCost: number;
  laborCost: number;
  unitTotal: number;
  total: number;
  unitCostPerCm2: number;
  screwUnitPrice: number;
  tyreClipUnitPrice: number;
  laborPercent: number;
};

export type FinishOption = "none" | "uv" | "lamination";

export type LargeFormatInput = {
  materialId: string;
  lengthIn: number;
  widthIn: number;
  quantity: number;
  finish: FinishOption;
};

export type LargeFormatResult = {
  areaSqIn: number;
  printCharge: number;
  uvCost: number;
  laminationCost: number;
  finishCost: number;
  total: number;
  ratePerSqIn: number;
  uvPercent: number;
  laminationPercent: number;
};
