import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { trackEvent } from "@/lib/analytics";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const formData = await req.formData();
    const requestId = formData.get("requestId") as string;
    const bidId = formData.get("bidId") as string;

    if (!requestId || !bidId) {
      return NextResponse.json(
        { error: "Missing requestId or bidId" },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const request = await prisma.serviceRequest.findUnique({
      where: { id: requestId },
      include: {
        booking: true,
        subcategory: true,
        invites: { include: { bid: true, vendor: true } },
      },
    });
    if (!request || request.booking) {
      return NextResponse.json(
        { error: "Request not found or already booked" },
        { status: 400 }
      );
    }

    const invite = request.invites.find((i) => i.bid?.id === bidId);
    if (!invite?.bid) {
      return NextResponse.json(
        { error: "Bid not found" },
        { status: 400 }
      );
    }

    const consumerId = session?.user?.id ?? request.userId;
    if (!consumerId) {
      return NextResponse.json(
        { error: "Sign in or provide contact to book" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: consumerId } });
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 401 }
      );
    }

    const booking = await prisma.booking.create({
      data: {
        requestId,
        bidId: invite.bid.id,
        consumerId,
        vendorId: invite.vendorId,
        status: "PENDING",
        paymentMode: request.subcategory.paymentModeDefault ?? "REQUEST_ONLY",
      },
    });

    await prisma.serviceRequest.update({
      where: { id: requestId },
      data: { status: "BOOKED" },
    });
    await prisma.bid.update({
      where: { id: invite.bid.id },
      data: { status: "SELECTED" },
    });

    await trackEvent("booking_confirmed", { bookingId: booking.id }, { userId: consumerId });

    return NextResponse.redirect(new URL(`/request/${requestId}?booked=1`, req.url));
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
