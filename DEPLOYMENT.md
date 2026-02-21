# Bringing Ally Home Services Live

Suggested ways to deploy this Next.js + PostgreSQL app (no SiteGround).

---

## Recommended: Vercel (app) + Neon (database)

Best fit for Next.js: host the app on Vercel and the database on Neon. Both have free tiers and work with your existing Prisma setup.

### 1. Database (Neon)

1. Sign up at [neon.tech](https://neon.tech).
2. Create a new project and copy the **connection string** (PostgreSQL).
3. Neon’s URL often includes `?sslmode=require` — keep it for production.

### 2. App (Vercel)

1. Push your code to **GitHub** (if not already).
2. Sign up at [vercel.com](https://vercel.com) and import your repo.
3. In the Vercel project, go to **Settings → Environment Variables** and add:

| Variable | Value | Notes |
|----------|--------|------|
| `DATABASE_URL` | Your Neon connection string | From Neon dashboard |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` | Your Vercel app URL (set after first deploy) |
| `NEXTAUTH_SECRET` | Long random string | e.g. `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_URL` | Same as `NEXTAUTH_URL` | Optional, for links in the app |

4. Deploy. Vercel will run `npm run build`; ensure build succeeds locally first (`npm run build`).

### 3. Apply schema and seed (one-time)

Vercel runs your app but doesn’t run migrations automatically. From your **local machine** (with the same `DATABASE_URL` as production), run:

```bash
# Point to production DB (use the same DATABASE_URL as in Vercel)
# Then:
npx prisma db push
npm run db:seed
```

Or use a separate script/CI step that runs `prisma migrate deploy` or `prisma db push` with the production `DATABASE_URL`.

### 4. Set NEXTAUTH_URL after first deploy

After the first deploy, Vercel gives you a URL like `https://ally-home-services-xxx.vercel.app`. Update `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` in Vercel to that URL and redeploy so auth works correctly.

---

## Alternative: Railway (app + database in one place)

If you prefer a single platform:

1. Sign up at [railway.app](https://railway.app).
2. **New Project** → **Deploy from GitHub** (connect repo).
3. Add a **PostgreSQL** service in the same project (Railway creates the DB and a `DATABASE_URL`).
4. In your app service, add env vars:
   - `DATABASE_URL` — use the variable Railway provides (e.g. `${{Postgres.DATABASE_URL}}`).
   - `NEXTAUTH_URL` — `https://your-app.up.railway.app` (after first deploy).
   - `NEXTAUTH_SECRET` — generate a secure secret.
5. Deploy. Run migrations/seed from your machine or add a build command that runs `prisma generate` and a release command that runs `prisma db push` or `prisma migrate deploy` if Railway supports it.

---

## Other options

- **Render** — [render.com](https://render.com): Web Service (Node) + PostgreSQL; similar to Railway.
- **Vercel + Vercel Postgres** — Use Vercel’s own Postgres and the `@vercel/postgres` or Prisma driver; good if you want everything under Vercel.
- **Fly.io** — Full control, good for global apps; you manage Node + Postgres or use Fly Postgres.

---

## Checklist before going live

- [ ] `npm run build` succeeds locally.
- [ ] `DATABASE_URL` is set on the host and points to a real PostgreSQL instance.
- [ ] `NEXTAUTH_URL` matches your live app URL (e.g. `https://your-app.vercel.app`).
- [ ] `NEXTAUTH_SECRET` is set to a long random value (never commit it).
- [ ] Schema applied in production (`prisma db push` or `prisma migrate deploy`).
- [ ] Seed run if needed (`npm run db:seed` with production `DATABASE_URL`).
