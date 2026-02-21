import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Header } from "@/components/layout/Header";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function VendorMonetizationPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const prisma = getPrisma();
  const vendor = await prisma.vendorProfile.findFirst({
    where: { userId: session.user.id },
    include: {
      serviceAreas: { include: { subcategory: true } },
      vendorMonetization: { include: { subcategory: true } },
    },
  });
  if (!vendor) redirect("/vendor/apply");

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Monetization</h1>
        <p className="text-gray-600 mb-6">
          Choose Pay Per Lead (PPL) or Commission per category. Pro tier unlocks more invites and better rates.
        </p>
        <div className="card p-6 space-y-4">
          {vendor.serviceAreas.map((area) => {
            const mon = vendor.vendorMonetization.find((m) => m.subcategoryId === area.subcategoryId);
            return (
              <div key={area.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <span>{area.subcategory.name}</span>
                <span className="text-sm text-gray-500">
                  {mon?.type ?? area.monetizationType} {mon?.isProTier ? "· Pro" : ""}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-gray-500">
          To change PPL vs Commission or upgrade to Pro, contact support. (Day-1: settings in admin.)
        </p>
      </main>
    </div>
  );
}
