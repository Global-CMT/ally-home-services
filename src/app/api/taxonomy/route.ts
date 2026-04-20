import { NextResponse } from "next/server";
import { getCategoriesWithSubcategories } from "@/lib/taxonomy";
import { getPrisma } from "@/lib/db";

/** GET /api/taxonomy — full tree (categories with subcategories, tags, intake questions) */
export async function GET() {
  try {
    getPrisma();
    const categories = await getCategoriesWithSubcategories();
    return NextResponse.json({ categories });
  } catch (e) {
    return NextResponse.json(
      { error: "Taxonomy unavailable" },
      { status: 503 }
    );
  }
}
