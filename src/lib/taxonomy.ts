import { prisma } from "./db";

export async function getCategoriesWithSubcategories() {
  if (!prisma) return [];
  return prisma!.serviceCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      subcategories: {
        orderBy: { sortOrder: "asc" },
        include: { tags: true, intakeQuestions: { orderBy: { sortOrder: "asc" } } },
      },
    },
  });
}

export async function getSubcategoryBySlug(categorySlug: string, subcategorySlug: string) {
  if (!prisma) return null;
  return prisma.subcategory.findFirst({
    where: {
      category: { slug: categorySlug },
      slug: subcategorySlug,
    },
    include: {
      category: true,
      intakeQuestions: { orderBy: { sortOrder: "asc" } },
      tags: true,
    },
  });
}
