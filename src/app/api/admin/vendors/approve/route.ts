import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { z } from "zod";
import { trackEvent } from "@/lib/analytics";

const bodySchema = z.object({
  vendorId: z.string(),
  status: z.enum(["APPROVED", "REJECTED"]),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { vendorId, status } = parsed.data;

  const prisma = getPrisma();
  await prisma.vendorProfile.update({
    where: { id: vendorId },
    data: { status },
  });

  if (status === "APPROVED") {
    await trackEvent("admin_approval", { vendorId });
  }

  return NextResponse.json({ ok: true });
}
