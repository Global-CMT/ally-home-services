import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const prisma = getPrisma();
  const events = await prisma.analyticsEvent.findMany({
    take: 100,
    orderBy: { createdAt: "desc" },
  });

  const byName = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.name] = (acc[e.name] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Analytics</h1>
      <p className="text-sm text-gray-500 mb-4">Events recorded end-to-end.</p>
      <div className="card p-4 mb-6">
        <h2 className="font-medium mb-2">Event counts</h2>
        <ul className="space-y-1 text-sm">
          {Object.entries(byName).map(([name, count]) => (
            <li key={name}>{name}: {count}</li>
          ))}
        </ul>
      </div>
      <div className="card p-4">
        <h2 className="font-medium mb-2">Recent events</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2">Name</th>
              <th className="text-left py-2">Time</th>
            </tr>
          </thead>
          <tbody>
            {events.slice(0, 20).map((e) => (
              <tr key={e.id} className="border-b border-gray-100">
                <td className="py-2">{e.name}</td>
                <td className="py-2">{e.createdAt.toISOString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
