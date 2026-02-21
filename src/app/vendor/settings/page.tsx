import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Header } from "@/components/layout/Header";

export const dynamic = "force-dynamic";

export default async function VendorSettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Settings</h1>
        <p className="text-gray-500">Profile, availability, and notification settings. (Placeholder for Day-1.)</p>
      </main>
    </div>
  );
}
