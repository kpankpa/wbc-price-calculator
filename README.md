# White Beam Concepts Price Calculator

A simple internal web app for White Beam Concepts Ltd to calculate signage and large format printing prices.

## What it does

- **Fabrication / Signage calculator**: calculates price from area, material rate, suspension screws, tyre clips, and labor percentage.
- **Large Format Printing calculator**: calculates print charge from area (square inches), material rate, quantity, and optional UV or lamination finish.
- **Unit switching on inputs**: length and width fields let you enter values in cm, m, inches, or feet.
- **Admin settings**: admin can update rates, percentages, product names, and add or remove materials.
- **Roles**: Admin and Staff. Staff can calculate prices. Admin can also change constants.

## Pricing logic (from the company spreadsheets)

### Fabrication / Signage
- Area (cm²) = Length x Width (converted to cm)
- Material cost = Area x Unit cost per cm²
- Screws cost = Screw quantity x Screw unit price
- Tyre clip cost = Tyre clip quantity x Tyre clip unit price
- Labor = (Material cost + Screws cost + Tyre clip cost) x Labor %
- Total = Material cost + Screws cost + Tyre clip cost + Labor

Default products: Reflective Sticker on Alucubond / Foam with UV (0.185/cm²), Sticker Only (0.04/cm²), Reflective Sticker on Alucubond, UV with Stand (0.208/cm²), Picture Frame with Wood Edge (0.173/cm²).
Default constants: Labor 20%, Suspension screw 25, Tyre clip 3.

### Large Format Printing
- Area (sq in) = Length x Width (converted to inches)
- Print charge = Area x Rate per sq in x Quantity
- UV cost = Print charge x UV %
- Lamination cost = Print charge x Lamination %
- Total = Print charge + selected finish (UV or Lamination or none)

Default materials: SAV (STICKER) 0.029818, FLEXY (BANNER) 0.0398, ONE-WAY VISION 0.0703, PVC MATERIAL / photopaper 0.0291676, TRANSPARENT 0.039999, CHINESS  REFLECTIVE 0.129999, PAPER 0.0485, 3M REFLECTIVE 0.548.
Default constants: UV 60%, Lamination 40%.

## Tech

- Next.js (App Router) + TypeScript + Tailwind CSS
- Neon Postgres (serverless) for shared settings storage
- Local browser storage fallback when no database is configured
- Lucide icons

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create env file:
   ```bash
   copy .env.example .env.local
   ```
3. Add your Neon connection string to `.env.local`:
   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
   NEXT_PUBLIC_ADMIN_PIN=1234
   ```
4. Create the database tables (run once in Neon SQL editor):
   - Use `db/schema.sql`
5. Start the app:
   ```bash
   npm run dev
   ```
6. Open http://localhost:3000

## Neon setup

1. Create a Neon project at https://neon.tech
2. Open the project dashboard and copy the connection string.
3. Paste it as `DATABASE_URL` in `.env.local`.
4. Run `db/schema.sql` in the Neon SQL Editor to create tables and seed default rates.

## Admin access

- Staff: select Staff and continue.
- Admin: select Admin and enter the PIN.
- Default PIN is `1234` (change with `NEXT_PUBLIC_ADMIN_PIN` in `.env.local`).

## Project structure

- `src/lib/calculations.ts` pricing formulas
- `src/lib/defaults.ts` default rates and constants
- `src/lib/store.ts` settings load/save (API + local fallback)
- `src/lib/db.ts` Neon database connection
- `src/app/api/settings/route.ts` settings API
- `src/components/App.tsx` main application UI
- `db/schema.sql` database schema and seed data
