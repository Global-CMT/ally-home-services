import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminInvitesPage() {
  const prisma = getPrisma();
  const invites = await prisma.invite.findMany({
    take: 50,
    orderBy: { createdAt: "desc" },
    include: {
      request: { include: { subcategory: true } },
      vendor: true,
      bid: true,
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Invites</h1>
      <table className="w-full text-sm card">
        <thead>
          <tr className="border-b bg-gray-50">
            <th className="text-left p-3">Request</th>
            <th className="text-left p-3">Vendor</th>
            <th className="text-left p-3">Status</th>
            <th className="text-left p-3">Bid</th>
          </tr>
        </thead>
        <tbody>
          {invites.map((i) => (
            <tr key={i.id} className="border-b border-gray-100">
              <td className="p-3">{i.request.subcategory.name} · {i.request.zip}</td>
              <td className="p-3">{i.vendor.displayName}</td>
              <td className="p-3">{i.status}</td>
              <td className="p-3">{i.bid ? `${(i.bid.amountCents / 100).toFixed(0)}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
