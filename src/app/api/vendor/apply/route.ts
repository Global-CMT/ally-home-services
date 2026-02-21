import { NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma } from "@/lib/db";
import { hash } from "bcryptjs";
import { randomBytes } from "crypto";

const bodySchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  businessAlias: z.string().optional(),
  zip: z.string().length(5),
  subcategoryIds: z.array(z.string()),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.message },
        { status: 400 }
      );
    }
    const { email, name, businessAlias, zip, subcategoryIds } = parsed.data;

    const prisma = getPrisma();
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name,
          role: "VENDOR",
          passwordHash: await hash("password", 10),
        },
      });
    }

    const existing = await prisma.vendorProfile.findUnique({
      where: { userId: user.id },
    });
    if (existing) {
      return NextResponse.json(
        { error: "You already have an application or profile." },
        { status: 400 }
      );
    }

    const displayName = name.split(" ")[0] + " " + (name.split(" ")[1]?.charAt(0) ?? "").toUpperCase() + ".";
    const publicId = "v_" + randomBytes(8).toString("hex");

    await prisma.vendorProfile.create({
      data: {
        userId: user.id,
        status: "PENDING",
        displayName,
        businessAlias: businessAlias ?? null,
        coverageZip: zip,
        coverageRadiusMiles: 25,
        publicId,
        serviceAreas: {
          create: subcategoryIds.slice(0, 20).map((subcategoryId) => ({
            subcategoryId,
            monetizationType: "PAY_PER_LEAD",
          })),
        },
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 }
    );
  }
}
