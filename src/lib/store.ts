import { defaultSettings } from "./defaults";
import type { AppSettings } from "./types";

const STORAGE_KEY = "wbc-price-calculator-settings-v1";

export function getLocalSettings(): AppSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return mergeSettings(parsed);
  } catch {
    return defaultSettings;
  }
}

export function saveLocalSettings(settings: AppSettings) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export function resetLocalSettings() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

function mergeSettings(parsed: Partial<AppSettings>): AppSettings {
  return {
    ...defaultSettings,
    ...parsed,
    fabricationProducts:
      Array.isArray(parsed.fabricationProducts) && parsed.fabricationProducts.length > 0
        ? parsed.fabricationProducts
        : defaultSettings.fabricationProducts,
    largeFormatMaterials:
      Array.isArray(parsed.largeFormatMaterials) && parsed.largeFormatMaterials.length > 0
        ? parsed.largeFormatMaterials
        : defaultSettings.largeFormatMaterials
  };
}

export async function loadSettings(): Promise<AppSettings> {
  // Try API (Neon-backed) first
  try {
    const res = await fetch("/api/settings", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data?.settings) {
        const merged = mergeSettings(data.settings);
        saveLocalSettings(merged);
        return merged;
      }
    }
  } catch {
    // fall back to local
  }
  return getLocalSettings();
}

export async function saveSettings(settings: AppSettings): Promise<{ ok: boolean; source: string; error?: string }> {
  saveLocalSettings(settings);
  try {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, source: "local", error: data?.error || "Failed to save to database" };
    return { ok: true, source: data?.source || "database" };
  } catch {
    return { ok: true, source: "local" };
  }
}

export function resetSettings() {
  resetLocalSettings();
}
