import { getPrisma } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPricingPage() {
  const prisma = getPrisma();
  const [markets, typicals, bands] = await Promise.all([
    prisma.market.findMany(),
    prisma.pricingTypical.findMany({
      include: { subcategory: true, market: true },
    }),
    prisma.pricingBandRule.findMany({
      include: { subcategory: true, market: true },
    }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Pricing rules</h1>
      <p className="text-sm text-gray-500 mb-4">Typical ranges and confidence bands per market + subcategory.</p>
      <div className="space-y-6">
        <div className="card p-4">
          <h2 className="font-medium mb-2">Typical ranges</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Market</th>
                <th className="text-left py-2">Subcategory</th>
                <th className="text-left py-2">Low – High</th>
              </tr>
            </thead>
            <tbody>
              {typicals.map((t) => (
                <tr key={t.id} className="border-b border-gray-100">
                  <td className="py-2">{t.market.name}</td>
                  <td className="py-2">{t.subcategory.name}</td>
                  <td className="py-2">{formatPrice(t.lowCents)} – {formatPrice(t.highCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card p-4">
          <h2 className="font-medium mb-2">Confidence bands</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Market</th>
                <th className="text-left py-2">Subcategory</th>
                <th className="text-left py-2">Low / Typical / High</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((b) => (
                <tr key={b.id} className="border-b border-gray-100">
                  <td className="py-2">{b.market.name}</td>
                  <td className="py-2">{b.subcategory.name}</td>
                  <td className="py-2">
                    {formatPrice(b.lowCents)} / {formatPrice(b.typicalLowCents)}–{formatPrice(b.typicalHighCents)} / {formatPrice(b.highCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
