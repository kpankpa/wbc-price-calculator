import { NextResponse } from "next/server";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { defaultSettings } from "@/lib/defaults";
import type { AppSettings } from "@/lib/types";

function normalizeSettings(input: any): AppSettings {
  const s = input || {};
  return {
    currency: typeof s.currency === "string" && s.currency.trim() ? s.currency : defaultSettings.currency,
    laborPercent: Number.isFinite(Number(s.laborPercent)) ? Number(s.laborPercent) : defaultSettings.laborPercent,
    screwUnitPrice: Number.isFinite(Number(s.screwUnitPrice)) ? Number(s.screwUnitPrice) : defaultSettings.screwUnitPrice,
    tyreClipUnitPrice: Number.isFinite(Number(s.tyreClipUnitPrice)) ? Number(s.tyreClipUnitPrice) : defaultSettings.tyreClipUnitPrice,
    uvPercent: Number.isFinite(Number(s.uvPercent)) ? Number(s.uvPercent) : defaultSettings.uvPercent,
    laminationPercent: Number.isFinite(Number(s.laminationPercent)) ? Number(s.laminationPercent) : defaultSettings.laminationPercent,
    adminPin: typeof s.adminPin === "string" && s.adminPin.trim() ? s.adminPin.trim() : defaultSettings.adminPin,
    fabricationProducts: Array.isArray(s.fabricationProducts) && s.fabricationProducts.length > 0
      ? s.fabricationProducts.map((p: any, i: number) => ({
          id: String(p.id || `fab-${i + 1}`),
          name: String(p.name || "Product"),
          unitCostPerCm2: Number.isFinite(Number(p.unitCostPerCm2)) ? Number(p.unitCostPerCm2) : 0,
          active: Boolean(p.active)
        }))
      : defaultSettings.fabricationProducts,
    largeFormatMaterials: Array.isArray(s.largeFormatMaterials) && s.largeFormatMaterials.length > 0
      ? s.largeFormatMaterials.map((m: any, i: number) => ({
          id: String(m.id || `mat-${i + 1}`),
          name: String(m.name || "Material"),
          ratePerSqIn: Number.isFinite(Number(m.ratePerSqIn)) ? Number(m.ratePerSqIn) : 0,
          active: Boolean(m.active)
        }))
      : defaultSettings.largeFormatMaterials
  };
}

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ settings: defaultSettings, source: "defaults" });
  }
  try {
    const sql = getSql();
    const settingsRows = await sql`select * from app_settings where id = 'default' limit 1`;
    const fabRows = await sql`select * from fabrication_products order by sort_order asc, name asc`;
    const matRows = await sql`select * from large_format_materials order by sort_order asc, name asc`;

    const row = settingsRows[0] as any;
    const settings: AppSettings = {
      currency: row?.currency ?? defaultSettings.currency,
      laborPercent: Number(row?.labor_percent ?? defaultSettings.laborPercent),
      screwUnitPrice: Number(row?.screw_unit_price ?? defaultSettings.screwUnitPrice),
      tyreClipUnitPrice: Number(row?.tyre_clip_unit_price ?? defaultSettings.tyreClipUnitPrice),
      uvPercent: Number(row?.uv_percent ?? defaultSettings.uvPercent),
      laminationPercent: Number(row?.lamination_percent ?? defaultSettings.laminationPercent),
      adminPin: String(row?.admin_pin ?? defaultSettings.adminPin),
      fabricationProducts: fabRows.length
        ? fabRows.map((p: any) => ({
            id: String(p.id),
            name: String(p.name),
            unitCostPerCm2: Number(p.unit_cost_per_cm2),
            active: Boolean(p.active)
          }))
        : defaultSettings.fabricationProducts,
      largeFormatMaterials: matRows.length
        ? matRows.map((m: any) => ({
            id: String(m.id),
            name: String(m.name),
            ratePerSqIn: Number(m.rate_per_sq_in),
            active: Boolean(m.active)
          }))
        : defaultSettings.largeFormatMaterials
    };

    return NextResponse.json({ settings, source: "database" });
  } catch (error: any) {
    return NextResponse.json({ settings: defaultSettings, source: "defaults", error: error?.message || "Database error" }, { status: 200 });
  }
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => null);
  const settings = normalizeSettings(body?.settings);

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, source: "local", settings });
  }

  try {
    const sql = getSql();
    await sql`
      insert into app_settings (id, currency, labor_percent, screw_unit_price, tyre_clip_unit_price, uv_percent, lamination_percent, admin_pin, updated_at)
      values ('default', ${settings.currency}, ${settings.laborPercent}, ${settings.screwUnitPrice}, ${settings.tyreClipUnitPrice}, ${settings.uvPercent}, ${settings.laminationPercent}, ${settings.adminPin}, now())
      on conflict (id) do update set
        currency = excluded.currency,
        labor_percent = excluded.labor_percent,
        screw_unit_price = excluded.screw_unit_price,
        tyre_clip_unit_price = excluded.tyre_clip_unit_price,
        uv_percent = excluded.uv_percent,
        lamination_percent = excluded.lamination_percent,
        admin_pin = excluded.admin_pin,
        updated_at = now()
    `;

    const fabIds = settings.fabricationProducts.map((p) => p.id);
    const matIds = settings.largeFormatMaterials.map((m) => m.id);

    // Upsert fabrication products
    for (let i = 0; i < settings.fabricationProducts.length; i++) {
      const p = settings.fabricationProducts[i];
      await sql`
        insert into fabrication_products (id, name, unit_cost_per_cm2, active, sort_order)
        values (${p.id}, ${p.name}, ${p.unitCostPerCm2}, ${p.active}, ${i})
        on conflict (id) do update set
          name = excluded.name,
          unit_cost_per_cm2 = excluded.unit_cost_per_cm2,
          active = excluded.active,
          sort_order = excluded.sort_order
      `;
    }
    // delete removed
    const fabRows = await sql`select id from fabrication_products`;
    for (const row of fabRows as any[]) {
      if (!fabIds.includes(String(row.id))) {
        await sql`delete from fabrication_products where id = ${String(row.id)}`;
      }
    }

    // Upsert materials
    for (let i = 0; i < settings.largeFormatMaterials.length; i++) {
      const m = settings.largeFormatMaterials[i];
      await sql`
        insert into large_format_materials (id, name, rate_per_sq_in, active, sort_order)
        values (${m.id}, ${m.name}, ${m.ratePerSqIn}, ${m.active}, ${i})
        on conflict (id) do update set
          name = excluded.name,
          rate_per_sq_in = excluded.rate_per_sq_in,
          active = excluded.active,
          sort_order = excluded.sort_order
      `;
    }
    const matRows = await sql`select id from large_format_materials`;
    for (const row of matRows as any[]) {
      if (!matIds.includes(String(row.id))) {
        await sql`delete from large_format_materials where id = ${String(row.id)}`;
      }
    }

    return NextResponse.json({ ok: true, source: "database", settings });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error?.message || "Failed to save settings" }, { status: 500 });
  }
}
