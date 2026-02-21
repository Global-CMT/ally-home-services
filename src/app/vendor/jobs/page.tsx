import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Header } from "@/components/layout/Header";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function VendorJobsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const prisma = getPrisma();
  const vendor = await prisma.vendorProfile.findFirst({
    where: { userId: session.user.id },
  });
  if (!vendor) redirect("/vendor/apply");

  const bookings = await prisma.booking.findMany({
    where: { vendorId: vendor.id },
    orderBy: { createdAt: "desc" },
    include: {
      request: { include: { subcategory: true } },
      consumer: true,
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Jobs</h1>
        {bookings.length === 0 ? (
          <p className="text-gray-500">No jobs yet.</p>
        ) : (
          <ul className="space-y-4">
            {bookings.map((b) => (
              <li key={b.id} className="card p-4">
                <p className="font-medium">{b.request.subcategory.name}</p>
                <p className="text-sm text-gray-500">Status: {b.status}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
