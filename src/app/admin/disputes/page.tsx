import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDisputesPage() {
  const prisma = getPrisma();
  const disputes = await prisma.dispute.findMany({
    orderBy: { createdAt: "desc" },
    include: { booking: true },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Disputes</h1>
      <p className="text-sm text-gray-500 mb-4">Dispute and refund workflow placeholders.</p>
      {disputes.length === 0 ? (
        <p className="text-gray-500">No disputes.</p>
      ) : (
        <ul className="space-y-4">
          {disputes.map((d) => (
            <li key={d.id} className="card p-4">
              <p className="font-medium">Booking {d.bookingId}</p>
              <p className="text-sm text-gray-600">{d.reason}</p>
              <p className="text-xs text-gray-500">Status: {d.status}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
