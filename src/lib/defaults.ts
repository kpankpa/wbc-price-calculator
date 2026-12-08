import type { AppSettings } from "./types";

export const defaultSettings: AppSettings = {
  currency: "GHS",
  laborPercent: 20,
  screwUnitPrice: 25,
  tyreClipUnitPrice: 3,
  uvPercent: 60,
  laminationPercent: 40,
  adminPin: "1234",
  fabricationProducts: [
    {
      id: "pvc-alucubond",
      name: "Reflective Sticker on Alucubond / Foam with UV",
      unitCostPerCm2: 0.185,
      active: true
    },
    {
      id: "sticker-only",
      name: "Sticker Only",
      unitCostPerCm2: 0.04,
      active: true
    },
    {
      id: "with-stand",
      name: "Reflective Sticker on Alucubond, UV with Stand",
      unitCostPerCm2: 0.208,
      active: true
    },
    {
      id: "picture-frame-wood",
      name: "Picture Frame with Wood Edge",
      unitCostPerCm2: 0.173,
      active: true
    }
  ],
  largeFormatMaterials: [
    { id: "sav-sticker", name: "SAV (STICKER)", ratePerSqIn: 0.029818, active: true },
    { id: "flexy-banner", name: "FLEXY (BANNER)", ratePerSqIn: 0.0398, active: true },
    { id: "one-way-vision", name: "ONE-WAY VISION", ratePerSqIn: 0.0703, active: true },
    { id: "pvc-photopaper", name: "PVC MATERIAL / photopaper", ratePerSqIn: 0.0291676, active: true },
    { id: "transparent", name: "TRANSPARENT", ratePerSqIn: 0.039999, active: true },
    { id: "chiness-reflective", name: "CHINESS  REFLECTIVE", ratePerSqIn: 0.129999, active: true },
    { id: "paper", name: "PAPER", ratePerSqIn: 0.0485, active: true },
    { id: "3m-reflective", name: "3M REFLECTIVE", ratePerSqIn: 0.548, active: true }
  ]
};
