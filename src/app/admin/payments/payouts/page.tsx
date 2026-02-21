import { getPrisma } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPayoutsPage() {
  const prisma = getPrisma();
  const payouts = await prisma.payout.findMany({
    take: 50,
    orderBy: { createdAt: "desc" },
    include: { booking: true },
  });
  const vendorIds = [...new Set(payouts.map((p) => p.vendorId))];
  const vendors = await prisma.vendorProfile.findMany({
    where: { id: { in: vendorIds } },
  });
  const vendorMap = Object.fromEntries(vendors.map((v) => [v.id, v]));

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Payouts</h1>
      <p className="text-sm text-gray-500 mb-4">Payment architecture supports request-only, deposit, and pay-through-Ally. Processor integration stubbed.</p>
      <table className="w-full text-sm card">
        <thead>
          <tr className="border-b bg-gray-50">
            <th className="text-left p-3">Vendor</th>
            <th className="text-left p-3">Amount</th>
            <th className="text-left p-3">Status</th>
            <th className="text-left p-3">Created</th>
          </tr>
        </thead>
        <tbody>
          {payouts.map((p) => (
            <tr key={p.id} className="border-b border-gray-100">
              <td className="p-3">{vendorMap[p.vendorId]?.displayName ?? p.vendorId}</td>
              <td className="p-3">{formatPrice(p.amountCents)}</td>
              <td className="p-3">{p.status}</td>
              <td className="p-3">{p.createdAt.toISOString().slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {payouts.length === 0 && (
        <p className="text-gray-500 mt-4">No payouts yet.</p>
      )}
    </div>
  );
}
