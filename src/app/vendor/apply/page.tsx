import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { VendorApplyForm } from "@/components/vendor/VendorApplyForm";
import { getCategoriesWithSubcategories } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export default async function VendorApplyPage() {
  const categories = await getCategoriesWithSubcategories();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Become an Ally Pro</h1>
        <p className="text-gray-600 mb-6">
          Join our invite-only network. Get matched with homeowners in Metro Atlanta. No haggling—set your bid and we handle the rest.
        </p>
        <VendorApplyForm categories={categories} />
      </main>
    </div>
  );
}
