import type {
  AppSettings,
  FabricationInput,
  FabricationResult,
  LargeFormatInput,
  LargeFormatResult
} from "./types";

const n = (value: number) => (Number.isFinite(value) ? value : 0);
const clamp = (value: number) => Math.max(0, n(value));

export function calculateFabrication(
  input: FabricationInput,
  settings: AppSettings
): FabricationResult {
  const product = settings.fabricationProducts.find((p) => p.id === input.productId);
  const unitCostPerCm2 = clamp(product?.unitCostPerCm2 ?? 0);
  const lengthCm = clamp(input.lengthCm);
  const widthCm = clamp(input.widthCm);
  const screwQty = clamp(input.screwQty);
  const tyreClipQty = clamp(input.tyreClipQty);
  const quantity = Math.max(1, clamp(input.quantity || 1));

  const areaCm2 = lengthCm * widthCm;
  const materialCost = areaCm2 * unitCostPerCm2;
  const screwCost = screwQty * clamp(settings.screwUnitPrice);
  const tyreClipCost = tyreClipQty * clamp(settings.tyreClipUnitPrice);
  const base = materialCost + screwCost + tyreClipCost;
  const laborCost = base * (clamp(settings.laborPercent) / 100);
  const unitTotal = base + laborCost;
  const total = unitTotal * quantity;

  return {
    areaCm2,
    materialCost,
    screwCost,
    tyreClipCost,
    laborCost,
    unitTotal,
    total,
    unitCostPerCm2,
    screwUnitPrice: clamp(settings.screwUnitPrice),
    tyreClipUnitPrice: clamp(settings.tyreClipUnitPrice),
    laborPercent: clamp(settings.laborPercent)
  };
}

export function calculateLargeFormat(
  input: LargeFormatInput,
  settings: AppSettings
): LargeFormatResult {
  const material = settings.largeFormatMaterials.find((m) => m.id === input.materialId);
  const ratePerSqIn = clamp(material?.ratePerSqIn ?? 0);
  const lengthIn = clamp(input.lengthIn);
  const widthIn = clamp(input.widthIn);
  const quantity = Math.max(1, clamp(input.quantity || 1));

  const areaSqIn = lengthIn * widthIn;
  const printCharge = areaSqIn * ratePerSqIn * quantity;
  const uvCost = printCharge * (clamp(settings.uvPercent) / 100);
  const laminationCost = printCharge * (clamp(settings.laminationPercent) / 100);
  const finishCost =
    input.finish === "uv" ? uvCost : input.finish === "lamination" ? laminationCost : 0;
  const total = printCharge + finishCost;

  return {
    areaSqIn,
    printCharge,
    uvCost,
    laminationCost,
    finishCost,
    total,
    ratePerSqIn,
    uvPercent: clamp(settings.uvPercent),
    laminationPercent: clamp(settings.laminationPercent)
  };
}

export function formatMoney(amount: number, currency: string) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${currency} ${safe.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export type LengthUnit = "cm" | "m" | "in" | "ft";

export function toInches(value: number, unit: LengthUnit) {
  const v = clamp(value);
  switch (unit) {
    case "in":
      return v;
    case "cm":
      return v / 2.54;
    case "m":
      return v * 39.37;
    case "ft":
      return v * 12;
  }
}

export function toCentimetres(value: number, unit: LengthUnit) {
  const v = clamp(value);
  switch (unit) {
    case "cm":
      return v;
    case "m":
      return v * 100;
    case "in":
      return v * 2.54;
    case "ft":
      return v * 30.48;
  }
}

export function cmToInches(cm: number) {
  return toInches(cm, "cm");
}
export function metersToInches(m: number) {
  return toInches(m, "m");
}
export function feetToInches(ft: number) {
  return toInches(ft, "ft");
}
