import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Header } from "@/components/layout/Header";
import { getPrisma } from "@/lib/db";
import { VendorBidForm } from "@/components/vendor/VendorBidForm";

export const dynamic = "force-dynamic";

export default async function VendorBidPage({
  params,
}: {
  params: Promise<{ inviteId: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { inviteId } = await params;
  const prisma = getPrisma();
  const invite = await prisma.invite.findFirst({
    where: { id: inviteId },
    include: {
      vendor: true,
      request: {
        include: {
          subcategory: true,
          _count: { select: { invites: true } },
        },
      },
      bid: true,
    },
  });

  if (!invite || invite.vendor.userId !== session.user.id) notFound();

  const typical = await prisma.pricingTypical.findFirst({
    where: {
      marketId: invite.request.marketId,
      subcategoryId: invite.request.subcategoryId,
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Submit your bid</h1>
        <p className="text-gray-600 mb-6">
          {invite.request.subcategory.name} · ZIP {invite.request.zip}
        </p>
        <VendorBidForm
          inviteId={inviteId}
          existingBid={invite.bid}
          typicalLow={typical?.lowCents}
          typicalHigh={typical?.highCents}
        />
      </main>
    </div>
  );
}
