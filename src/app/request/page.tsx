import { Header } from "@/components/layout/Header";
import { RequestWizard } from "@/components/consumer/RequestWizard";
import { getCategoriesWithSubcategories } from "@/lib/taxonomy";
import { getMarketForZip } from "@/lib/market";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type SearchParams = { zip?: string; category?: string; subcategory?: string };

export default async function RequestPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const zip = (params.zip ?? "").toString().replace(/\D/g, "").slice(0, 5);
  const categorySlug = (params.category ?? "").toString();
  const subcategorySlug = (params.subcategory ?? "").toString();

  let categories: Awaited<ReturnType<typeof getCategoriesWithSubcategories>> = [];
  try {
    const [cats, market] = await Promise.all([
      getCategoriesWithSubcategories(),
      zip.length === 5 ? getMarketForZip(zip) : Promise.resolve(null),
    ]);
    categories = cats ?? [];

    if (zip.length === 5 && !market) {
      redirect("/?error=zip");
    }
  } catch (e) {
    console.error("Request page data load failed:", e);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-6 pb-24">
        <RequestWizard
          initialZip={zip}
          initialCategorySlug={categorySlug}
          initialSubcategorySlug={subcategorySlug}
          categories={categories}
        />
      </main>
    </div>
  );
}
