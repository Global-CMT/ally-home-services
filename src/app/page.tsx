import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { ServiceGrid } from "@/components/consumer/ServiceGrid";
import { HeroZip } from "@/components/consumer/HeroZip";
import { TrustBlock } from "@/components/consumer/TrustBlock";
import { getCategoriesWithSubcategories } from "@/lib/taxonomy";
import { getOrCreateAtlantaMarket } from "@/lib/market";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: Awaited<ReturnType<typeof getCategoriesWithSubcategories>> = [];
  let typicalMap: Record<string, { low: number; high: number }> = {};
  try {
    const [cats, market] = await Promise.all([
      getCategoriesWithSubcategories(),
      getOrCreateAtlantaMarket(),
    ]);
    categories = cats ?? [];
    if (market && prisma) {
      const typicalBySub = await prisma.pricingTypical.findMany({
        where: { marketId: market.id },
      });
      typicalMap = Object.fromEntries(
        typicalBySub.map((t) => [t.subcategoryId, { low: t.lowCents, high: t.highCents }])
      );
    }
  } catch (e) {
    console.error("HomePage data load failed:", e);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero - CertaPro-inspired */}
        <section className="relative bg-gradient-to-br from-ally-primary to-ally-accent text-white">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative mx-auto max-w-5xl px-4 py-20 sm:py-28 text-center">
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              We Do The Haggling.
            </h1>
            <p className="mt-4 text-lg text-white/90 sm:text-xl max-w-2xl mx-auto">
              Get matched with verified pros in 60 seconds. Typical pricing upfront. No surprise quotes.
            </p>
            <HeroZip />
            <p className="mt-4 text-sm text-white/80">
              Serving Metro Atlanta · 25-mile radius
            </p>
          </div>
        </section>

        {/* Service grid - Thumbtack-inspired */}
        <section id="services" className="mx-auto max-w-7xl px-4 py-16">
          {!prisma && (
            <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <strong>Database not connected.</strong> Add <code className="bg-amber-100 px-1">DATABASE_URL</code> to{" "}
              <code className="bg-amber-100 px-1">.env</code> in the project root, then run{" "}
              <code className="bg-amber-100 px-1">npx prisma db push</code> and{" "}
              <code className="bg-amber-100 px-1">npx prisma db seed</code>. Restart the dev server after changing .env.
            </div>
          )}
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Popular services</h2>
          <ServiceGrid
            categories={categories}
            typicalMap={typicalMap}
          />
        </section>

        {/* How it works + Trust */}
        <TrustBlock />
      </main>
      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-500">
        <Link href="/guarantee" className="underline hover:text-gray-700">Guarantee</Link>
        {" · "}
        <Link href="/dispute-policy" className="underline hover:text-gray-700">Dispute policy</Link>
        {" · "}
        <Link href="/help" className="underline hover:text-gray-700">Help</Link>
      </footer>
    </div>
  );
}
