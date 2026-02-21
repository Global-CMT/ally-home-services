import Link from "next/link";
import { getPrisma } from "@/lib/db";
import { AdminVendorApproval } from "@/components/admin/AdminVendorApproval";

export const dynamic = "force-dynamic";

export default async function AdminVendorsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const prisma = getPrisma();
  const params = await searchParams;
  const status = params.status as "PENDING" | "APPROVED" | "REJECTED" | undefined;

  const vendors = await prisma.vendorProfile.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { email: true, name: true } },
      serviceAreas: { include: { subcategory: true } },
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-4">Vendors</h1>
      <div className="flex gap-2 mb-6">
        <Link href="/admin/vendors" className="btn-secondary py-1 px-3 text-sm">All</Link>
        <Link href="/admin/vendors?status=PENDING" className="btn-secondary py-1 px-3 text-sm">Pending</Link>
        <Link href="/admin/vendors?status=APPROVED" className="btn-secondary py-1 px-3 text-sm">Approved</Link>
      </div>
      <ul className="space-y-4">
        {vendors.map((v) => (
          <li key={v.id} className="card p-4 flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="font-medium">{v.displayName} {v.businessAlias && `· ${v.businessAlias}`}</p>
              <p className="text-sm text-gray-500">{v.user.email} · ZIP {v.coverageZip}</p>
              <p className="text-xs text-gray-400">{v.status}</p>
            </div>
            <AdminVendorApproval vendorId={v.id} status={v.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
