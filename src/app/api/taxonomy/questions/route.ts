import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";

/** GET /api/taxonomy/questions?subcategorySlug=&categorySlug= — intake questions for a subcategory */
export async function GET(request: NextRequest) {
  const subcategorySlug = request.nextUrl.searchParams.get("subcategorySlug");
  const categorySlug = request.nextUrl.searchParams.get("categorySlug");
  if (!subcategorySlug || !categorySlug) {
    return NextResponse.json(
      { error: "subcategorySlug and categorySlug required" },
      { status: 400 }
    );
  }
  try {
    const prisma = getPrisma();
    const questions = await prisma.intakeQuestion.findMany({
      where: {
        subcategory: {
          slug: subcategorySlug,
          category: { slug: categorySlug },
        },
      },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ questions });
  } catch (e) {
    return NextResponse.json(
      { error: "Taxonomy unavailable" },
      { status: 503 }
    );
  }
}
