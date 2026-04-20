import { Header } from "@/components/layout/Header";
import { VendorApplyForm } from "@/components/vendor/VendorApplyForm";
import { getCategoriesWithSubcategories } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export default async function VendorApplyPage() {
  const categories = await getCategoriesWithSubcategories();

  return (
    <div className="min-h-screen flex flex-col bg-[#1a365d]">
      <Header />
      <main className="flex-1 flex items-start justify-center px-4 py-12 sm:py-16">
        {/* Angi-style white card */}
        <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-xl sm:p-8">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Grow your business in Metro Atlanta.
          </h1>
          <p className="mt-2 text-base text-gray-600">
            Join our invite-only network. Get matched with homeowners—no haggling. Set your bid and we handle the rest.
          </p>
          <VendorApplyForm categories={categories} />
          <p className="mt-8 text-center text-sm text-gray-500">
            Questions? Contact us or we can call you.
          </p>
        </div>
      </main>
    </div>
  );
}
