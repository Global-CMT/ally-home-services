import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { z } from "zod";

const bodySchema = z.object({
  inviteId: z.string(),
  amountCents: z.number().int().positive(),
  notes: z.string().optional(),
  valueAdd: z.string().optional(),
  outOfTypicalReason: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.message },
        { status: 400 }
      );
    }
    const { inviteId, amountCents, notes, valueAdd, outOfTypicalReason } = parsed.data;

    const prisma = getPrisma();
    const invite = await prisma.invite.findFirst({
      where: { id: inviteId },
      include: { vendor: true, request: true },
    });

    if (!invite || invite.vendor.userId !== session.user.id) {
      return NextResponse.json({ error: "Invite not found" }, { status: 404 });
    }
    if (invite.status !== "PENDING") {
      return NextResponse.json(
        { error: "Invite already responded" },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.invite.update({
        where: { id: inviteId },
        data: { status: "ACCEPTED", respondedAt: new Date() },
      }),
      prisma.bid.upsert({
        where: { inviteId },
        create: {
          inviteId,
          vendorId: invite.vendorId,
          amountCents,
          notes: notes ?? null,
          valueAdd: valueAdd ?? null,
          outOfTypicalReason: outOfTypicalReason ?? null,
          status: "SUBMITTED",
          submittedAt: new Date(),
        },
        update: {
          amountCents,
          notes: notes ?? null,
          valueAdd: valueAdd ?? null,
          outOfTypicalReason: outOfTypicalReason ?? null,
          status: "SUBMITTED",
          submittedAt: new Date(),
        },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to submit bid" },
      { status: 500 }
    );
  }
}
