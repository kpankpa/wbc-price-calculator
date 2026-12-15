"use client";

import React, { useEffect, useMemo, useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import {
  Calculator,
  Settings,
  LogOut,
  Shield,
  User,
  Ruler,
  Package,
  Wrench,
  Printer,
  RefreshCw,
  Plus,
  Trash2,
  ChevronRight,
  Info
} from "lucide-react";
import { defaultSettings } from "@/lib/defaults";
import { loadSettings, saveSettings } from "@/lib/store";
import {
  calculateFabrication,
  calculateLargeFormat,
  formatMoney,
  toCentimetres,
  toInches
} from "@/lib/calculations";
import type { LengthUnit } from "@/lib/calculations";
import type { AppSettings, FinishOption, Role } from "@/lib/types";

type Tab = "fabrication" | "large-format" | "settings";

const LENGTH_UNITS: { value: LengthUnit; label: string }[] = [
  { value: "in", label: "Inches (in)" },
  { value: "cm", label: "Centimetres (cm)" },
  { value: "m", label: "Metres (m)" },
  { value: "ft", label: "Feet (ft)" }
];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function num(v: string) {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}

function positiveNumberError(value: string, label: string) {
  if (!value.trim()) return "";
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0
    ? ""
    : `${label} must be greater than zero.`;
}

function wholeNumberError(value: string, label: string, minimum: number) {
  if (!value.trim()) return "";
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= minimum
    ? ""
    : `${label} must be a whole number of ${minimum} or more.`;
}

function isPositiveNumber(value: string) {
  return value.trim() !== "" && Number.isFinite(Number(value)) && Number(value) > 0;
}

function isWholeNumberAtLeast(value: string, minimum: number) {
  return value.trim() !== "" && Number.isInteger(Number(value)) && Number(value) >= minimum;
}

export default function App() {
  const { data: session, isPending } = useSession();
  const [role, setRole] = useState<Role>("staff");
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [showPinBox, setShowPinBox] = useState(false);
  const [tab, setTab] = useState<Tab>("fabrication");
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [ready, setReady] = useState(false);
  const [saveNote, setSaveNote] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      setSettings(s);
      setReady(true);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready || !loaded) return;
    (async () => {
      const result = await saveSettings(settings);
      if (result.ok) {
        setSaveNote(result.source === "database" ? "Saved to database." : "Saved on this device.");
      } else {
        setSaveNote(result.error || "Could not save changes.");
      }
    })();
  }, [settings, ready, loaded]);

  function unlockAdmin() {
    const expected = settings.adminPin || process.env.NEXT_PUBLIC_ADMIN_PIN || "1234";
    if (pin.trim() !== expected) {
      setPinError("Incorrect admin PIN.");
      return;
    }
    setRole("admin");
    setPin("");
    setPinError("");
    setShowPinBox(false);
  }

  function switchToStaff() {
    setRole("staff");
    setTab("fabrication");
    setPin("");
    setPinError("");
    setShowPinBox(false);
  }

  async function handleLogout() {
    setRole("staff");
    setTab("fabrication");
    setPin("");
    setPinError("");
    setShowPinBox(false);
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          window.location.href = "/";
        }
      }
    });
  }

  function updateSettings(next: AppSettings) {
    setSettings(next);
    setSaveNote("Changes saved.");
    window.setTimeout(() => setSaveNote(""), 1800);
  }

  if (isPending || !ready) {
    return (
      <div className="min-h-screen bg-[#FCFCFA] flex items-center justify-center text-brand-black">
        <div className="flex items-center gap-3 text-sm text-neutral-500">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Loading...
        </div>
      </div>
    );
  }

  if (!session) {
    return <LoginScreen />;
  }

  const name = session.user?.name || session.user?.email || "User";
  const email = session.user?.email || "";

  return (
    <div className="min-h-screen bg-[#FCFCFA]">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-brand-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center flex-shrink-0 overflow-hidden">
              <img src="/whitebeamconcept.png" alt="White Beam Concepts logo" className="w-10 h-10 object-contain" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-semibold text-brand-black tracking-tight truncate">
                  White Beam Concepts
                </h1>
              </div>
              <p className="text-xs text-neutral-500">Price Calculator</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-brand-gray rounded-lg text-sm">
              {role === "admin" ? <Shield className="w-4 h-4 text-brand-orange" /> : <User className="w-4 h-4 text-brand-orange" />}
              <span className="text-neutral-700 max-w-[220px] truncate">{email || name}</span>
              <span className="text-neutral-400">/</span>
              <span className="capitalize text-neutral-600">{role}</span>
            </div>
            {role === "staff" ? (
              <button
                type="button"
                onClick={() => { setShowPinBox((v) => !v); setPinError(""); }}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:text-brand-black hover:bg-brand-gray rounded-lg transition-colors"
              >
                <Shield className="w-4 h-4 text-brand-orange" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={switchToStaff}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm text-neutral-700 hover:text-brand-black hover:bg-brand-gray rounded-lg transition-colors"
              >
                <User className="w-4 h-4 text-brand-orange" />
                <span className="hidden sm:inline">Staff view</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm text-neutral-600 hover:text-brand-black hover:bg-brand-gray rounded-lg transition-colors"
              aria-label="Log out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      {showPinBox && role === "staff" && (
        <div className="border-b border-brand-line bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="w-full sm:w-64">
              <label className="block text-xs font-medium text-neutral-600 mb-1.5">Admin PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter admin PIN"
                className="w-full px-3 py-2.5 rounded-lg bg-brand-gray text-sm text-brand-black outline-none focus:ring-2 focus:ring-brand-orange/30"
              />
            </div>
            <button
              type="button"
              onClick={unlockAdmin}
              className="px-4 py-2.5 rounded-lg bg-brand-black text-white text-sm font-medium hover:bg-black transition-colors"
            >
              Unlock admin
            </button>
            {pinError && <p className="text-sm text-red-600 sm:pb-2">{pinError}</p>}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold tracking-tight text-brand-black">Price calculators</h2>
          <p className="text-sm text-neutral-500">
            {role === "admin"
              ? "Choose a job type to calculate a price, or manage the current rate card."
              : "Choose a job type, enter its measurements, and review the estimate."}
          </p>
        </div>

        <nav aria-label="Price calculators" className="flex flex-wrap gap-2 mb-6">
          <TabButton active={tab === "fabrication"} onClick={() => setTab("fabrication")} icon={<Wrench className="w-4 h-4" />} label="Fabrication / Signage" />
          <TabButton active={tab === "large-format"} onClick={() => setTab("large-format")} icon={<Printer className="w-4 h-4" />} label="Large Format Printing" />
          {role === "admin" && (
            <TabButton active={tab === "settings"} onClick={() => setTab("settings")} icon={<Settings className="w-4 h-4" />} label="Rates and Settings" />
          )}
        </nav>

        {tab === "fabrication" && <FabricationCalculator settings={settings} />}
        {tab === "large-format" && <LargeFormatCalculator settings={settings} />}
        {tab === "settings" && role === "admin" && (
          <AdminSettings settings={settings} onChange={updateSettings} saveNote={saveNote} />
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-xs text-neutral-400">
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
          <span>White Beam Concepts Ltd. Internal pricing tool.</span>
          <span className="sm:hidden flex items-center gap-2 text-neutral-500">
            {role === "admin" ? <Shield className="w-3.5 h-3.5 text-brand-orange" /> : <User className="w-3.5 h-3.5 text-brand-orange" />}
            {name.toLowerCase() === role ? role : `${name} (${role})`}
          </span>
        </div>
      </footer>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-brand-orange text-white"
          : "bg-white text-neutral-700 hover:bg-brand-gray"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function LoginScreen() {
  return (
    <div className="min-h-screen bg-[#FCFCFA] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-soft overflow-hidden">
            <img src="/whitebeamconcept.png" alt="White Beam Concepts logo" className="w-16 h-16 object-contain" />
          </div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-orange mb-2">White Beam Concepts</p>
          <h1 className="text-2xl font-semibold text-brand-black tracking-tight">Price Calculator</h1>
          <p className="text-sm text-neutral-500 mt-2">Sign in to access the calculator.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-soft p-6 sm:p-7">
          <p className="text-sm text-neutral-600 mb-5">
            Use the company Google account to continue. Access is limited to the approved White Beam Concepts emails.
          </p>
          <button
            type="button"
            onClick={async () => { await authClient.signIn.social({ provider: "google", callbackURL: "/" }); }}
            className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-brand-black text-white text-sm font-medium hover:bg-black transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC5E" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
          <p className="text-xs text-neutral-400 mt-4">
            Only <span className="text-neutral-600">whitebeamdesign@gmail.com, whitebeaminfo@gmail.com</span> can sign in.
          </p>
        </div>
      </div>
    </div>
  );
}




function StatRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 py-2 ${strong ? "text-brand-black" : "text-neutral-600"}`}>
      <span className={`text-sm ${strong ? "font-semibold" : ""}`}>{label}</span>
      <span className={`${strong ? "text-base font-semibold" : "text-sm font-medium"}`}>{value}</span>
    </div>
  );
}
function Field({
  label,
  children,
  hint
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-neutral-700 mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-xs text-neutral-400 mt-1.5">{hint}</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-red-600">{message}</p>;
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-4 py-3 rounded-lg bg-brand-gray text-brand-black placeholder:text-neutral-400 outline-none focus:ring-2 focus:ring-brand-orange/30 ${props.className || ""}`}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full px-4 py-3 rounded-lg bg-brand-gray text-brand-black outline-none focus:ring-2 focus:ring-brand-orange/30 ${props.className || ""}`}
    />
  );
}

function FabricationCalculator({ settings }: { settings: AppSettings }) {
  const products = settings.fabricationProducts.filter((p) => p.active);
  const [productId, setProductId] = useState(products[0]?.id || settings.fabricationProducts[0]?.id || "");
  const [lengthValue, setLengthValue] = useState("");
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>("cm");
  const [widthValue, setWidthValue] = useState("");
  const [widthUnit, setWidthUnit] = useState<LengthUnit>("cm");
  const [screwQty, setScrewQty] = useState("0");
  const [tyreClipQty, setTyreClipQty] = useState("0");
  const [quantity, setQuantity] = useState("1");

  useEffect(() => {
    if (!products.find((p) => p.id === productId) && products[0]) {
      setProductId(products[0].id);
    }
  }, [products, productId]);

  const lengthCm = toCentimetres(num(lengthValue), lengthUnit);
  const widthCm = toCentimetres(num(widthValue), widthUnit);

  const lengthError = positiveNumberError(lengthValue, "Length");
  const widthError = positiveNumberError(widthValue, "Width");
  const screwError = wholeNumberError(screwQty, "Suspension screw quantity", 0);
  const clipError = wholeNumberError(tyreClipQty, "Tyre clip quantity", 0);
  const quantityError = wholeNumberError(quantity, "Quantity", 1);
  const canCalculate =
    products.some((p) => p.id === productId) &&
    isPositiveNumber(lengthValue) &&
    isPositiveNumber(widthValue) &&
    (!screwQty.trim() || isWholeNumberAtLeast(screwQty, 0)) &&
    (!tyreClipQty.trim() || isWholeNumberAtLeast(tyreClipQty, 0)) &&
    isWholeNumberAtLeast(quantity, 1);

  const result = useMemo(
    () =>
      calculateFabrication(
        {
          productId,
          lengthCm,
          widthCm,
          screwQty: num(screwQty),
          tyreClipQty: num(tyreClipQty),
          quantity: num(quantity) || 1
        },
        settings
      ),
    [productId, lengthCm, widthCm, screwQty, tyreClipQty, quantity, settings]
  );

  const c = settings.currency;
  const selected = products.find((p) => p.id === productId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 bg-white rounded-2xl shadow-soft p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold text-brand-black">Fabrication / Signage</h2>
            <p className="text-sm text-neutral-500 mt-1">
              For Alucubond, foam, sticker, and frame jobs priced by area.
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-orangeLight flex items-center justify-center flex-shrink-0">
            <Ruler className="w-5 h-5 text-brand-orange" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="Product type">
              <Select value={productId} onChange={(e) => setProductId(e.target.value)} disabled={products.length === 0}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({c} {p.unitCostPerCm2} per cm²)
                  </option>
                ))}
              </Select>
              {products.length === 0 && (
                <p className="mt-2 text-sm text-amber-800" role="status">
                  No active products are available. Ask an admin to activate a product.
                </p>
              )}
            </Field>
          </div>
          <Field label="Length">
            <div className="flex gap-2">
              <Input type="number" min="0.01" step="any" value={lengthValue} onChange={(e) => setLengthValue(e.target.value)} placeholder="e.g. 122" aria-invalid={Boolean(lengthError)} className="min-w-0 flex-1" />
              <select value={lengthUnit} onChange={(e) => setLengthUnit(e.target.value as LengthUnit)} className="shrink-0 w-40 sm:w-48 px-3 py-3 rounded-lg bg-brand-gray text-brand-black outline-none focus:ring-2 focus:ring-brand-orange/30" aria-label="Length unit">
                {LENGTH_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
              </select>
            </div>
            <FieldError message={lengthError} />
            <p className="mt-1 text-xs text-neutral-500">
              {lengthUnit === "cm" ? "Enter the length and choose the unit." : `= ${lengthCm.toLocaleString("en-US", { maximumFractionDigits: 4 })} cm`}
            </p>
          </Field>
          <Field label="Width">
            <div className="flex gap-2">
              <Input type="number" min="0.01" step="any" value={widthValue} onChange={(e) => setWidthValue(e.target.value)} placeholder="e.g. 61" aria-invalid={Boolean(widthError)} className="min-w-0 flex-1" />
              <select value={widthUnit} onChange={(e) => setWidthUnit(e.target.value as LengthUnit)} className="shrink-0 w-40 sm:w-48 px-3 py-3 rounded-lg bg-brand-gray text-brand-black outline-none focus:ring-2 focus:ring-brand-orange/30" aria-label="Width unit">
                {LENGTH_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
              </select>
            </div>
            <FieldError message={widthError} />
            <p className="mt-1 text-xs text-neutral-500">
              {widthUnit === "cm" ? "Enter the width and choose the unit." : `= ${widthCm.toLocaleString("en-US", { maximumFractionDigits: 4 })} cm`}
            </p>
          </Field>
          <Field label="Suspension screws per item (qty)" hint={`Unit price: ${c} ${settings.screwUnitPrice}`}>
            <Input type="number" min="0" step="1" value={screwQty} onChange={(e) => setScrewQty(e.target.value)} placeholder="0" aria-invalid={Boolean(screwError)} />
            {screwError && <span className="block text-xs text-red-700 mt-1.5" aria-live="polite">{screwError}</span>}
          </Field>
          <Field label="Tyre clips per item (qty)" hint={`Unit price: ${c} ${settings.tyreClipUnitPrice}`}>
            <Input type="number" min="0" step="1" value={tyreClipQty} onChange={(e) => setTyreClipQty(e.target.value)} placeholder="0" aria-invalid={Boolean(clipError)} />
            {clipError && <span className="block text-xs text-red-700 mt-1.5" aria-live="polite">{clipError}</span>}
          </Field>
          <Field label="Quantity" hint="Whole items">
            <Input type="number" min="1" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="1" aria-invalid={Boolean(quantityError)} />
            {quantityError && <span className="block text-xs text-red-700 mt-1.5" aria-live="polite">{quantityError}</span>}
          </Field>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-[#FAFAF8] text-sm text-neutral-600">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-brand-orange mt-0.5 flex-shrink-0" />
            <p>
              Calculation: area = length x width. Material cost = area x unit cost. Labor = {settings.laborPercent}% of (material + screws + tyre clips). Total = material + screws + tyre clips + labor.
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 bg-white rounded-2xl shadow-soft p-5 sm:p-6 h-fit">
        <p className="text-sm font-medium text-neutral-500 mb-1">Price breakdown</p>
        <p className="text-xs text-neutral-400 mb-4">{selected?.name || "Select a product"}</p>

        {canCalculate ? (
          <>
            <div className="divide-y divide-brand-line">
              <StatRow label="Area per item" value={`${result.areaCm2.toLocaleString("en-US", { maximumFractionDigits: 2 })} cm²`} />
              <StatRow label="Quantity" value={quantity} />
              <StatRow label={`Material per item (${c} ${result.unitCostPerCm2} / cm²)`} value={formatMoney(result.materialCost, c)} />
              <StatRow label={`Suspension screws per item (${num(screwQty) || 0} x ${c} ${result.screwUnitPrice})`} value={formatMoney(result.screwCost, c)} />
              <StatRow label={`Tyre clips per item (${num(tyreClipQty) || 0} x ${c} ${result.tyreClipUnitPrice})`} value={formatMoney(result.tyreClipCost, c)} />
              <StatRow label={`Labor per item (${result.laborPercent}%)`} value={formatMoney(result.laborCost, c)} />
              <StatRow label="Unit total" value={formatMoney(result.unitTotal, c)} />
            </div>
            <div className="mt-5 p-4 rounded-xl bg-brand-black text-white" aria-live="polite">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-white/70 uppercase tracking-wide">Total for {quantity} {Number(quantity) === 1 ? "item" : "items"}</p>
                  <p className="text-xs text-white/70 mt-1">Unit total × quantity</p>
                </div>
                <p className="text-2xl font-semibold tracking-tight">{formatMoney(result.total, c)}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-brand-line bg-[#FAFAF8] p-5 text-sm text-neutral-600" role="status">
            {products.length === 0
              ? "An active product is required before a price can be calculated."
              : "Enter valid dimensions and quantity to see the estimate."}
          </div>
        )}
      </div>
    </div>
  );
}

function LargeFormatCalculator({ settings }: { settings: AppSettings }) {
  const materials = settings.largeFormatMaterials.filter((m) => m.active);
  const [materialId, setMaterialId] = useState(materials[0]?.id || settings.largeFormatMaterials[0]?.id || "");
  const [lengthValue, setLengthValue] = useState("");
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>("in");
  const [widthValue, setWidthValue] = useState("");
  const [widthUnit, setWidthUnit] = useState<LengthUnit>("in");
  const [quantity, setQuantity] = useState("1");
  const [finish, setFinish] = useState<FinishOption>("none");

  useEffect(() => {
    if (!materials.find((m) => m.id === materialId) && materials[0]) {
      setMaterialId(materials[0].id);
    }
  }, [materials, materialId]);

  const lengthIn = toInches(num(lengthValue), lengthUnit);
  const widthIn = toInches(num(widthValue), widthUnit);

  const lengthError = positiveNumberError(lengthValue, "Length");
  const widthError = positiveNumberError(widthValue, "Width");
  const quantityError = wholeNumberError(quantity, "Quantity", 1);
  const canCalculate =
    materials.some((m) => m.id === materialId) &&
    isPositiveNumber(lengthValue) &&
    isPositiveNumber(widthValue) &&
    isWholeNumberAtLeast(quantity, 1);

  const result = useMemo(
    () =>
      calculateLargeFormat(
        {
          materialId,
          lengthIn,
          widthIn,
          quantity: num(quantity) || 1,
          finish
        },
        settings
      ),
    [materialId, lengthIn, widthIn, quantity, finish, settings]
  );

  const c = settings.currency;
  const selected = materials.find((m) => m.id === materialId);

  function applyConversion(value: string, convert: (n: number) => number, setter: (value: string) => void) {
    if (!isPositiveNumber(value)) return;
    setter(String(convert(Number(value))));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white rounded-2xl shadow-soft p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-semibold text-brand-black">Large Format Printing</h2>
              <p className="text-sm text-neutral-500 mt-1">
                Calculate print cost by size, quantity, and finish.
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-brand-orangeLight flex items-center justify-center flex-shrink-0">
              <Printer className="w-5 h-5 text-brand-orange" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Field label="Material / job type">
                <Select value={materialId} onChange={(e) => setMaterialId(e.target.value)} disabled={materials.length === 0}>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({c} {m.ratePerSqIn} per sq in)
                    </option>
                  ))}
                </Select>
                {materials.length === 0 && (
                  <p className="mt-2 text-sm text-amber-800" role="status">
                    No active materials are available. Ask an admin to activate a material.
                  </p>
                )}
              </Field>
            </div>
            <Field label="Length">
              <div className="flex gap-2">
                <Input type="number" min="0.01" step="any" value={lengthValue} onChange={(e) => setLengthValue(e.target.value)} placeholder="e.g. 96" aria-invalid={Boolean(lengthError)} className="min-w-0 flex-1" />
                <select value={lengthUnit} onChange={(e) => setLengthUnit(e.target.value as LengthUnit)} className="shrink-0 w-40 sm:w-48 px-3 py-3 rounded-lg bg-brand-gray text-brand-black outline-none focus:ring-2 focus:ring-brand-orange/30" aria-label="Length unit">
                  {LENGTH_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                </select>
              </div>
              <FieldError message={lengthError} />
              <p className="mt-1 text-xs text-neutral-500">
                {lengthUnit === "in" ? "Enter the length and choose the unit." : `= ${lengthIn.toLocaleString("en-US", { maximumFractionDigits: 4 })} inches`}
              </p>
            </Field>
            <Field label="Width">
              <div className="flex gap-2">
                <Input type="number" min="0.01" step="any" value={widthValue} onChange={(e) => setWidthValue(e.target.value)} placeholder="e.g. 96" aria-invalid={Boolean(widthError)} className="min-w-0 flex-1" />
                <select value={widthUnit} onChange={(e) => setWidthUnit(e.target.value as LengthUnit)} className="shrink-0 w-40 sm:w-48 px-3 py-3 rounded-lg bg-brand-gray text-brand-black outline-none focus:ring-2 focus:ring-brand-orange/30" aria-label="Width unit">
                  {LENGTH_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                </select>
              </div>
              <FieldError message={widthError} />
              <p className="mt-1 text-xs text-neutral-500">
                {widthUnit === "in" ? "Enter the width and choose the unit." : `= ${widthIn.toLocaleString("en-US", { maximumFractionDigits: 4 })} inches`}
              </p>
            </Field>
            <Field label="Quantity" hint="Whole items">
              <Input type="number" min="1" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="1" aria-invalid={Boolean(quantityError)} />
              {quantityError && <span className="block text-xs text-red-700 mt-1.5" aria-live="polite">{quantityError}</span>}
            </Field>
            <Field label="Finish">
              <Select value={finish} onChange={(e) => setFinish(e.target.value as FinishOption)}>
                <option value="none">No finish</option>
                <option value="uv">UV ({settings.uvPercent}%)</option>
                <option value="lamination">Lamination ({settings.laminationPercent}%)</option>
              </Select>
            </Field>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-[#FAFAF8] text-sm text-neutral-600">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-brand-orange mt-0.5 flex-shrink-0" />
              <p>
                Print subtotal = length × width × rate × quantity. The selected finish is added to the print subtotal.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 bg-white rounded-2xl shadow-soft p-5 sm:p-6 h-fit">
        <p className="text-sm font-medium text-neutral-500 mb-1">Price breakdown</p>
        <p className="text-xs text-neutral-400 mb-4">{selected?.name || "Select a material"}</p>

        {canCalculate ? (
          <>
            <div className="divide-y divide-brand-line">
              <StatRow label="Area per item" value={`${result.areaSqIn.toLocaleString("en-US", { maximumFractionDigits: 2 })} sq in`} />
              <StatRow label="Quantity" value={quantity} />
              <StatRow label={`Rate (${c} per sq in)`} value={`${result.ratePerSqIn}`} />
              <StatRow label={`Print subtotal (${quantity} ${Number(quantity) === 1 ? "item" : "items"})`} value={formatMoney(result.printCharge, c)} />
              <StatRow
                label={finish === "uv" ? `UV finish (${result.uvPercent}%)` : finish === "lamination" ? `Lamination (${result.laminationPercent}%)` : "Finish"}
                value={finish === "none" ? "None" : formatMoney(result.finishCost, c)}
              />
              <StatRow label="Unit total" value={formatMoney(result.total / Number(quantity), c)} />
            </div>
            <div className="mt-5 p-4 rounded-xl bg-brand-black text-white" aria-live="polite">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-white/70 uppercase tracking-wide">Total for {quantity} {Number(quantity) === 1 ? "item" : "items"}</p>
                  <p className="text-xs text-white/70 mt-1">
                    {finish === "none" ? "No finish" : finish === "uv" ? `Includes UV (${settings.uvPercent}%)` : `Includes lamination (${settings.laminationPercent}%)`}
                  </p>
                </div>
                <p className="text-2xl font-semibold tracking-tight">{formatMoney(result.total, c)}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-brand-line bg-[#FAFAF8] p-5 text-sm text-neutral-600" role="status">
            {materials.length === 0
              ? "An active material is required before a price can be calculated."
              : "Enter valid dimensions and quantity to see the estimate."}
          </div>
        )}
      </div>
    </div>
  );
}

function NumericSettingInput({
  value,
  onCommit,
  min = 0,
  className,
  id
}: {
  value: number;
  onCommit: (value: number) => void;
  min?: number;
  className?: string;
  id?: string;
}) {
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function commit() {
    const parsed = Number(draft);
    if (!draft.trim() || !Number.isFinite(parsed) || parsed < min) {
      setError(`Enter a number of ${min} or more.`);
      return;
    }
    setError("");
    onCommit(parsed);
  }

  return (
    <div>
      <Input
        id={id}
        type="number"
        min={min}
        step="any"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setError("");
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        aria-invalid={Boolean(error)}
        className={className}
      />
      {error && <span className="block text-xs text-red-700 mt-1.5" role="alert">{error}</span>}
    </div>
  );
}

function AdminSettings({
  settings,
  onChange,
  saveNote
}: {
  settings: AppSettings;
  onChange: (s: AppSettings) => void;
  saveNote: string;
}) {
  function setField<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  function updateFabrication(id: string, patch: Partial<AppSettings["fabricationProducts"][number]>) {
    onChange({
      ...settings,
      fabricationProducts: settings.fabricationProducts.map((p) => (p.id === id ? { ...p, ...patch } : p))
    });
  }
  function addFabrication() {
    onChange({
      ...settings,
      fabricationProducts: [
        ...settings.fabricationProducts,
        { id: uid(), name: "New product", unitCostPerCm2: 0, active: false }
      ]
    });
  }
  function removeFabrication(id: string) {
    if (settings.fabricationProducts.length <= 1) return;
    const product = settings.fabricationProducts.find((item) => item.id === id);
    if (!window.confirm(`Remove ${product?.name || "this product"}?`)) return;
    onChange({ ...settings, fabricationProducts: settings.fabricationProducts.filter((p) => p.id !== id) });
  }

  function updateMaterial(id: string, patch: Partial<AppSettings["largeFormatMaterials"][number]>) {
    onChange({
      ...settings,
      largeFormatMaterials: settings.largeFormatMaterials.map((m) => (m.id === id ? { ...m, ...patch } : m))
    });
  }
  function addMaterial() {
    onChange({
      ...settings,
      largeFormatMaterials: [
        ...settings.largeFormatMaterials,
        { id: uid(), name: "New material", ratePerSqIn: 0, active: false }
      ]
    });
  }
  function removeMaterial(id: string) {
    if (settings.largeFormatMaterials.length <= 1) return;
    const material = settings.largeFormatMaterials.find((item) => item.id === id);
    if (!window.confirm(`Remove ${material?.name || "this material"}?`)) return;
    onChange({ ...settings, largeFormatMaterials: settings.largeFormatMaterials.filter((m) => m.id !== id) });
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-soft p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold text-brand-black">Rates and settings</h2>
            <p className="text-sm text-neutral-500 mt-1">
              These values control all price calculations. Changes are saved automatically.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {saveNote && <span className="text-sm text-green-700" role="status" aria-live="polite">{saveNote}</span>}
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Reset all rates and settings to the default values?")) {
                  onChange(defaultSettings);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand-gray text-neutral-700 text-sm font-medium hover:bg-[#EFEFED] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reset to defaults
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Currency" hint="Shown on all prices (for example GHS)">
            <Input value={settings.currency} onChange={(e) => setField("currency", e.target.value)} placeholder="GHS" />
          </Field>
          <Field label="Admin PIN" hint="Used to unlock admin settings">
            <Input type="text" value={settings.adminPin} onChange={(e) => setField("adminPin", e.target.value)} placeholder="Enter PIN" />
          </Field>
          <Field label="Labor percentage (%)" hint="Applied on material + screws + tyre clips">
            <NumericSettingInput value={settings.laborPercent} onCommit={(value) => setField("laborPercent", value)} />
          </Field>
          <Field label="Suspension screw unit price" hint={`Per screw (${settings.currency})`}>
            <NumericSettingInput value={settings.screwUnitPrice} onCommit={(value) => setField("screwUnitPrice", value)} />
          </Field>
          <Field label="Tyre clip unit price" hint={`Per tyre clip (${settings.currency})`}>
            <NumericSettingInput value={settings.tyreClipUnitPrice} onCommit={(value) => setField("tyreClipUnitPrice", value)} />
          </Field>
          <Field label="UV percentage (%)" hint="Applied on print charge">
            <NumericSettingInput value={settings.uvPercent} onCommit={(value) => setField("uvPercent", value)} />
          </Field>
          <Field label="Lamination percentage (%)" hint="Applied on print charge">
            <NumericSettingInput value={settings.laminationPercent} onCommit={(value) => setField("laminationPercent", value)} />
          </Field>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-base font-semibold text-brand-black">Fabrication / signage products</h3>
            <p className="text-sm text-neutral-500 mt-1">Unit cost is per square centimetre (cm²).</p>
          </div>
          <button type="button" onClick={addFabrication} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-orange text-white text-sm font-medium hover:bg-brand-orangeDark transition-colors">
            <Plus className="w-4 h-4" /> Add product
          </button>
        </div>

        <div className="space-y-3">
          {settings.fabricationProducts.map((p) => (
            <div key={p.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-[#FAFAF8] items-end">
              <div className="md:col-span-6">
                <label htmlFor={`fab-name-${p.id}`} className="block text-xs font-medium text-neutral-500 mb-1.5">Product name</label>
                <input id={`fab-name-${p.id}`} value={p.name} onChange={(e) => updateFabrication(p.id, { name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-white text-sm text-brand-black outline-none focus:ring-2 focus:ring-brand-orange/30" />
              </div>
              <div className="md:col-span-3">
                <label htmlFor={`fab-rate-${p.id}`} className="block text-xs font-medium text-neutral-500 mb-1.5">Unit cost per cm² ({settings.currency})</label>
                <NumericSettingInput id={`fab-rate-${p.id}`} value={p.unitCostPerCm2} onCommit={(value) => updateFabrication(p.id, { unitCostPerCm2: value })} className="px-3 py-2.5 rounded-lg bg-white text-sm" />
              </div>
              <div className="md:col-span-2 flex items-center gap-2 py-2.5">
                <input id={`fab-${p.id}`} type="checkbox" checked={p.active} onChange={(e) => updateFabrication(p.id, { active: e.target.checked })}
                  className="w-4 h-4 accent-[#F47A1F]" />
                <label htmlFor={`fab-${p.id}`} className="text-sm text-neutral-600">Active</label>
              </div>
              <div className="md:col-span-1 flex md:justify-end">
                <button type="button" onClick={() => removeFabrication(p.id)} disabled={settings.fabricationProducts.length <= 1} className="p-2.5 rounded-lg text-neutral-500 hover:text-red-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 transition-colors" aria-label={`Remove ${p.name || "product"}`} title={settings.fabricationProducts.length <= 1 ? "At least one product must remain" : `Remove ${p.name}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-base font-semibold text-brand-black">Large format printing materials</h3>
            <p className="text-sm text-neutral-500 mt-1">Rate is per square inch (sq in).</p>
          </div>
          <button type="button" onClick={addMaterial} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-orange text-white text-sm font-medium hover:bg-brand-orangeDark transition-colors">
            <Plus className="w-4 h-4" /> Add material
          </button>
        </div>

        <div className="space-y-3">
          {settings.largeFormatMaterials.map((m) => (
            <div key={m.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-[#FAFAF8] items-end">
              <div className="md:col-span-6">
                <label htmlFor={`lf-name-${m.id}`} className="block text-xs font-medium text-neutral-500 mb-1.5">Material name</label>
                <input id={`lf-name-${m.id}`} value={m.name} onChange={(e) => updateMaterial(m.id, { name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-white text-sm text-brand-black outline-none focus:ring-2 focus:ring-brand-orange/30" />
              </div>
              <div className="md:col-span-3">
                <label htmlFor={`lf-rate-${m.id}`} className="block text-xs font-medium text-neutral-500 mb-1.5">Rate per sq in ({settings.currency})</label>
                <NumericSettingInput id={`lf-rate-${m.id}`} value={m.ratePerSqIn} onCommit={(value) => updateMaterial(m.id, { ratePerSqIn: value })} className="px-3 py-2.5 rounded-lg bg-white text-sm" />
              </div>
              <div className="md:col-span-2 flex items-center gap-2 py-2.5">
                <input id={`lf-${m.id}`} type="checkbox" checked={m.active} onChange={(e) => updateMaterial(m.id, { active: e.target.checked })}
                  className="w-4 h-4 accent-[#F47A1F]" />
                <label htmlFor={`lf-${m.id}`} className="text-sm text-neutral-600">Active</label>
              </div>
              <div className="md:col-span-1 flex md:justify-end">
                <button type="button" onClick={() => removeMaterial(m.id)} disabled={settings.largeFormatMaterials.length <= 1} className="p-2.5 rounded-lg text-neutral-500 hover:text-red-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 transition-colors" aria-label={`Remove ${m.name || "material"}`} title={settings.largeFormatMaterials.length <= 1 ? "At least one material must remain" : `Remove ${m.name}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#FFF8F2] rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
            <Package className="w-4 h-4 text-brand-orange" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-brand-black">How these settings affect pricing</h3>
            <ul className="mt-2 text-sm text-neutral-600 space-y-1.5">
              <li>Fabrication total = (area x unit cost + screws + tyre clips) + labor percentage.</li>
              <li>Large format print charge = area (sq in) x rate x quantity.</li>
              <li>UV and lamination are calculated as a percentage of print charge and added based on the selected finish.</li>
              <li>Inactive products or materials stay saved here but are hidden from the calculator lists.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
