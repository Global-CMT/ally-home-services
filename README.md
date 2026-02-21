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

## Project layout

- `src/app/` — Routes (consumer, vendor, admin, auth, policy pages)
- `src/components/` — UI and domain components
- `src/lib/` — DB, auth, analytics, market gating, taxonomy
- `prisma/schema.prisma` — Full data model
- `prisma/seed.ts` — Atlanta market, categories/subcategories, intake questions, typical pricing, sample vendor, admin user

## Expansion

- Add markets and `GeoRule`/ZIP lists; reuse `PricingTypical` and `PricingBandRule` per market.
- Wire payment processor (Stripe) to `PaymentIntent` and `Payout`.
- Add invite rules (count, response window, performance weighting) via `AdminSettings` or dedicated tables.
