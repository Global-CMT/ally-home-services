import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Header } from "@/components/layout/Header";
import { getPrisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ClipboardList, Mail, DollarSign } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VendorDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const prisma = getPrisma();
  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      invites: {
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { request: { include: { subcategory: true } } },
      },
    },
  });

  if (!vendor) redirect("/vendor/apply");
  if (vendor.status !== "APPROVED") {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 mx-auto max-w-xl w-full px-4 py-12 text-center">
          <h1 className="text-xl font-semibold text-gray-900">Your application is under review</h1>
          <p className="text-gray-600 mt-2">We’ll notify you when you’re approved.</p>
        </main>
      </div>
    );
  }

  const pendingInvites = await prisma.invite.count({
    where: { vendorId: vendor.id, status: "PENDING" },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-3 mb-8">
          <Link href="/vendor/invites" className="card p-6 flex items-center gap-4">
            <Mail className="h-10 w-10 text-ally-accent" />
            <div>
              <p className="text-2xl font-semibold">{pendingInvites}</p>
              <p className="text-sm text-gray-600">Pending invites</p>
            </div>
          </Link>
          <Link href="/vendor/jobs" className="card p-6 flex items-center gap-4">
            <ClipboardList className="h-10 w-10 text-ally-trust" />
            <div>
              <p className="text-2xl font-semibold">—</p>
              <p className="text-sm text-gray-600">Active jobs</p>
            </div>
          </Link>
          <Link href="/vendor/monetization" className="card p-6 flex items-center gap-4">
            <DollarSign className="h-10 w-10 text-ally-primary" />
            <div>
              <p className="text-2xl font-semibold">—</p>
              <p className="text-sm text-gray-600">Earnings</p>
            </div>
          </Link>
        </div>
        <div className="card p-6">
          <h2 className="font-medium text-gray-900 mb-4">Recent invites</h2>
          {vendor.invites.length === 0 ? (
            <p className="text-gray-500">No invites yet.</p>
          ) : (
            <ul className="space-y-2">
              {vendor.invites.map((i) => (
                <li key={i.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <span>{i.request.subcategory.name} · {i.request.zip}</span>
                  <Link href={`/vendor/bid/${i.id}`}>
                    <Button size="sm">{i.status === "PENDING" ? "Respond" : "View"}</Button>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
