import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminTaxonomyPage() {
  const prisma = getPrisma();
  const categories = await prisma.serviceCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      subcategories: {
        orderBy: { sortOrder: "asc" },
        include: { intakeQuestions: { orderBy: { sortOrder: "asc" } } },
      },
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Taxonomy</h1>
      <p className="text-sm text-gray-500 mb-4">Categories, subcategories, and intake questions. (Editor UI placeholder—seed defines Day-1 data.)</p>
      <div className="space-y-6">
        {categories.map((cat) => (
          <div key={cat.id} className="card p-4">
            <h2 className="font-medium text-gray-900">{cat.name}</h2>
            <ul className="mt-2 ml-4 space-y-1">
              {cat.subcategories.map((sub) => (
                <li key={sub.id} className="text-sm">
                  {sub.name}
                  {sub.intakeQuestions.length > 0 && (
                    <span className="text-gray-500"> ({sub.intakeQuestions.length} questions)</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
