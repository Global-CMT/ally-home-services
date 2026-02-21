import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const prisma = getPrisma();
  const settings = await prisma.adminSettings.findMany();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Admin settings</h1>
      <p className="text-sm text-gray-500 mb-4">Invite rules, response windows, etc. (Key-value store; editor placeholder.)</p>
      {settings.length === 0 ? (
        <p className="text-gray-500">No settings. Seed can populate defaults.</p>
      ) : (
        <ul className="space-y-2">
          {settings.map((s) => (
            <li key={s.id} className="text-sm">{s.key}: {s.value}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
