import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { BidCompareCards } from "@/components/consumer/BidCompareCards";
import { ConfidenceBand } from "@/components/consumer/ConfidenceBand";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function BidsPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  const prisma = getPrisma();
  const request = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
    include: {
      subcategory: { include: { category: true } },
      invites: {
        where: { status: "ACCEPTED" },
        include: {
          vendor: true,
          bid: true,
        },
      },
      booking: true,
    },
  });

  if (!request) notFound();

  const bids = request.invites
    .filter((i) => i.bid && i.bid.status === "SUBMITTED")
    .map((i) => ({
      invite: i,
      bid: i.bid!,
      vendor: i.vendor,
    }));

  const bandRule = await prisma.pricingBandRule.findFirst({
    where: {
      marketId: request.marketId,
      subcategoryId: request.subcategoryId,
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Compare bids: {request.subcategory.name}
        </h1>
        <p className="text-gray-600 mb-6">
          Ally guarantees we seek the best matched pricing options. Select a pro to book. Contact stays private until booking.
        </p>

        {bandRule && (
          <ConfidenceBand
            lowCents={bandRule.lowCents}
            typicalLow={bandRule.typicalLowCents}
            typicalHigh={bandRule.typicalHighCents}
            highCents={bandRule.highCents}
          />
        )}

        <BidCompareCards bids={bids} requestId={requestId} />
      </main>
    </div>
  );
}
