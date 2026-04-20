import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";

/** GET /api/taxonomy/subcategories?categorySlug= — list subcategories for a category */
export async function GET(request: NextRequest) {
  const categorySlug = request.nextUrl.searchParams.get("categorySlug");
  if (!categorySlug) {
    return NextResponse.json(
      { error: "categorySlug required" },
      { status: 400 }
    );
  }
  try {
    const prisma = getPrisma();
    const subcategories = await prisma.subcategory.findMany({
      where: { category: { slug: categorySlug } },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        quoteOnly: true,
        requirePhotoUpload: true,
        sortOrder: true,
      },
    });
    return NextResponse.json({ subcategories });
  } catch (e) {
    return NextResponse.json(
      { error: "Taxonomy unavailable" },
      { status: 503 }
    );
  }
}
