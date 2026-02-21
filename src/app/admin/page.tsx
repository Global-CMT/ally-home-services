import Link from "next/link";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const prisma = getPrisma();
  const [vendors, requests, bookings] = await Promise.all([
    prisma.vendorProfile.count(),
    prisma.serviceRequest.count({ where: { status: { not: "DRAFT" } } }),
    prisma.booking.count(),
  ]);
  const pendingVendors = await prisma.vendorProfile.count({
    where: { status: "PENDING" },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Admin dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="card p-4">
          <p className="text-2xl font-semibold">{vendors}</p>
          <p className="text-sm text-gray-600">Vendors</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-semibold">{pendingVendors}</p>
          <p className="text-sm text-gray-600">Pending approval</p>
          <Link href="/admin/vendors?status=PENDING" className="text-sm text-ally-accent hover:underline">Review</Link>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-semibold">{requests}</p>
          <p className="text-sm text-gray-600">Requests</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-semibold">{bookings}</p>
          <p className="text-sm text-gray-600">Bookings</p>
        </div>
      </div>
    </div>
  );
}
