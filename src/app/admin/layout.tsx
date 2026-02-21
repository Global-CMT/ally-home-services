import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "ADMIN") redirect("/");

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-gray-200 bg-white p-4 flex flex-col gap-2">
        <Link href="/admin" className="font-semibold text-ally-primary">Admin</Link>
        <Link href="/admin/vendors" className="text-sm text-gray-600 hover:text-ally-primary">Vendors</Link>
        <Link href="/admin/taxonomy" className="text-sm text-gray-600 hover:text-ally-primary">Taxonomy</Link>
        <Link href="/admin/pricing" className="text-sm text-gray-600 hover:text-ally-primary">Pricing</Link>
        <Link href="/admin/invites" className="text-sm text-gray-600 hover:text-ally-primary">Invites</Link>
        <Link href="/admin/payments/payouts" className="text-sm text-gray-600 hover:text-ally-primary">Payouts</Link>
        <Link href="/admin/disputes" className="text-sm text-gray-600 hover:text-ally-primary">Disputes</Link>
        <Link href="/admin/analytics" className="text-sm text-gray-600 hover:text-ally-primary">Analytics</Link>
        <Link href="/admin/settings" className="text-sm text-gray-600 hover:text-ally-primary">Settings</Link>
      </aside>
      <main className="flex-1 p-6 bg-ally-surface">{children}</main>
    </div>
  );
}
