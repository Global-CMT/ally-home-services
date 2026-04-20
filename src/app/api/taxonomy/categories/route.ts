import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";

/** GET /api/taxonomy/categories — list categories (no subcategories) */
export async function GET() {
  try {
    const prisma = getPrisma();
    const categories = await prisma.serviceCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, name: true, description: true, icon: true, sortOrder: true },
    });
    return NextResponse.json({ categories });
  } catch (e) {
    return NextResponse.json(
      { error: "Taxonomy unavailable" },
      { status: 503 }
    );
  }
}
