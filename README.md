# Ally Home Services

Trust-forward, concierge-led home services marketplace for Metro Atlanta (25-mile radius). Day-1 launch with consumer wizard, vendor invite/bid flow, admin console, and expansion-ready architecture.

## Stack

- **Next.js 15** (App Router) + **TypeScript** + **Tailwind CSS**
- **Prisma** + **PostgreSQL**
- **NextAuth** (credentials, role-based: Consumer / Vendor / Admin)
- **Zod** validation, **Radix UI** primitives

## Quick start

1. **Environment**

   ```bash
   cp .env.example .env
   # Set DATABASE_URL and NEXTAUTH_SECRET (e.g. `openssl rand -base64 32`)
   ```

2. **Database**

   ```bash
   npm install
   npx prisma db push
   npx prisma db seed
   ```

3. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Seed accounts

- **Admin:** `admin@allyhomeserv.com` / `password`
- **Vendor (approved):** `pro@example.com` / `password`

## Features (Day-1)

- **Consumer:** ZIP hero → service grid (typical pricing) → multi-step wizard → request submission → status page → bid comparison + confidence band → masked vendor profiles → booking
- **Vendor:** Apply → admin approval → dashboard → invites → submit bid (with typical range + out-of-typical reason) → jobs, monetization, settings placeholders
- **Admin:** Vendor approvals, taxonomy view, pricing rules (typical + band), invites list, payouts, disputes, analytics events, settings
- **Payments:** Request-only, deposit-hold, and pay-through-Ally modes modeled; intents/payouts in DB (processor stubbed)
- **Trust:** Vendor identity masked (display name, no phone/email) until booking; in-app messaging only
- **Geo:** Atlanta 25-mile ZIP gating; multi-region schema (markets, geo rules, pricing per market)

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm run dev`  | Start dev server         |
| `npm run build`| Build for production     |
| `npm run db:push` | Push Prisma schema   |
| `npm run db:seed`  | Seed DB (Atlanta, taxonomy, sample vendor, admin) |
| `npm run db:studio`| Open Prisma Studio   |

## Services taxonomy

The app uses a **single source-of-truth** taxonomy for categories, subcategories, tags, and intake questions.

- **Seed data:** `src/data/services-taxonomy.seed.json` — 15 categories, 91 subcategories, with tags and 6–11 intake questions each. Validated with Zod (`src/lib/taxonomy-schema.ts`).
- **Seed flow:** `prisma/seed.ts` calls `seedTaxonomyFromJson()` first; if the JSON loads, it upserts categories, subcategories, tags, and intake questions (idempotent). Otherwise the legacy ALLY_SEED taxonomy is used.
- **APIs:**
  - `GET /api/taxonomy` — full tree
  - `GET /api/taxonomy/categories` — categories only
  - `GET /api/taxonomy/subcategories?categorySlug=` — subcategories for a category
  - `GET /api/taxonomy/questions?subcategorySlug=&categorySlug=` — intake questions for a subcategory
  - `POST /api/leads` — submit lead payload: `{ categorySlug, subcategorySlug, answers, contact: { name, phone, email } }` (Zod-validated; creates `ServiceRequest` and invites).
- **Request flow:** `/request` — step 1: select category → step 2: select subcategory → step 3: dynamic intake form (questions from API) → step 4: review + submit. Intake question types: text, textarea, select, number, date, time_window, phone, email, address, yes_no, photo_upload; optional conditionals and mapping (stored in validation JSON).

## Project layout

- `src/app/` — Routes (consumer, vendor, admin, auth, policy pages)
- `src/components/` — UI and domain components
- `src/lib/` — DB, auth, analytics, market gating, taxonomy (schema + load-taxonomy)
- `src/data/services-taxonomy.seed.json` — Taxonomy seed (categories, subcategories, tags, intake questions)
- `prisma/schema.prisma` — Full data model
- `prisma/seed.ts` — Atlanta market, taxonomy from JSON (or ALLY_SEED), typical pricing, sample vendor, admin user
- `prisma/seed-taxonomy-from-json.ts` — Idempotent taxonomy loader from JSON

## Expansion

- Add markets and `GeoRule`/ZIP lists; reuse `PricingTypical` and `PricingBandRule` per market.
- Wire payment processor (Stripe) to `PaymentIntent` and `Payout`.
- Add invite rules (count, response window, performance weighting) via `AdminSettings` or dedicated tables.
