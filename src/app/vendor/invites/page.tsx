import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Header } from "@/components/layout/Header";
import { getPrisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function VendorInvitesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const prisma = getPrisma();
  const vendor = await prisma.vendorProfile.findFirst({
    where: { userId: session.user.id, status: "APPROVED" },
  });
  if (!vendor) redirect("/vendor/apply");

  const invites = await prisma.invite.findMany({
    where: { vendorId: vendor.id },
    orderBy: { createdAt: "desc" },
    include: {
      request: { include: { subcategory: { include: { category: true } } } },
      bid: true,
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Invites</h1>
        <ul className="space-y-4">
          {invites.map((inv) => (
            <li key={inv.id} className="card p-4 flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="font-medium">{inv.request.subcategory.category.name} → {inv.request.subcategory.name}</p>
                <p className="text-sm text-gray-500">ZIP: {inv.request.zip} · {inv.request.urgency ?? "—"}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm ${inv.status === "PENDING" ? "text-amber-600" : "text-gray-500"}`}>
                  {inv.status}
                </span>
                <Link href={`/vendor/bid/${inv.id}`}>
                  <Button size="sm">{inv.status === "PENDING" ? "Respond" : "View bid"}</Button>
                </Link>
              </div>
            </li>
          ))}
        </ul>
        {invites.length === 0 && (
          <p className="text-gray-500 text-center py-8">No invites yet.</p>
        )}
      </main>
    </div>
  );
}
