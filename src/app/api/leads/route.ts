import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { getMarketForZip } from "@/lib/market";
import { trackEvent } from "@/lib/analytics";
import { leadPayloadSchema } from "@/lib/taxonomy-schema";

/** POST /api/leads — create a lead (service request) from taxonomy selection + answers */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const parsed = leadPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.message },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const zip = data.zip ?? data.answers?.zip;
    const zipStr = typeof zip === "string" ? zip.replace(/\D/g, "").slice(0, 5) : "";
    if (zipStr.length < 5) {
      return NextResponse.json(
        { error: "ZIP code is required (in zip or answers.zip)" },
        { status: 400 }
      );
    }

    const market = await getMarketForZip(zipStr);
    if (!market) {
      return NextResponse.json(
        { error: "We're not serving this ZIP yet. Metro Atlanta only." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const subcategory = await prisma.subcategory.findFirst({
      where: {
        slug: data.subcategorySlug,
        category: { slug: data.categorySlug },
      },
    });
    if (!subcategory) {
      return NextResponse.json(
        { error: "Invalid category or service" },
        { status: 400 }
      );
    }

    const address =
      data.address ??
      (typeof data.answers?.address === "string" ? data.answers.address : null);
    const request = await prisma.serviceRequest.create({
      data: {
        marketId: market.id,
        subcategoryId: subcategory.id,
        zip: zipStr,
        address,
        userId: session?.user?.id ?? null,
        status: "SUBMITTED",
        urgency: data.urgency ?? null,
        scheduleFrom: data.scheduleFrom ? new Date(data.scheduleFrom) : null,
        scheduleTo: data.scheduleTo ? new Date(data.scheduleTo) : null,
        answers: data.answers ? JSON.stringify(data.answers) : null,
        photoUrls: data.photoUrls?.length ? JSON.stringify(data.photoUrls) : null,
      },
    });

    const vendors = await prisma.vendorProfile.findMany({
      where: {
        status: "APPROVED",
        serviceAreas: { some: { subcategoryId: subcategory.id } },
      },
      take: 5,
    });
    const responseDueAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    await prisma.invite.createMany({
      data: vendors.map((v) => ({
        requestId: request.id,
        vendorId: v.id,
        status: "PENDING",
        responseDueAt,
      })),
    });
    if (vendors.length > 0) {
      await prisma.serviceRequest.update({
        where: { id: request.id },
        data: { status: "INVITED" },
      });
    }

    await trackEvent("request_submitted", {
      requestId: request.id,
      subcategoryId: subcategory.id,
      marketId: market.id,
    }, { userId: session?.user?.id, requestId: request.id });

    return NextResponse.json({ id: request.id, requestId: request.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create lead" },
      { status: 500 }
    );
  }
}
