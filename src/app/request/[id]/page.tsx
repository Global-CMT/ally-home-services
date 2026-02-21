import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { getPrisma } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusSteps = [
  { key: "SUBMITTED", label: "Submitted" },
  { key: "INVITED", label: "Inviting pros" },
  { key: "BIDS_RECEIVED", label: "Bids received" },
  { key: "BOOKED", label: "Booked" },
  { key: "COMPLETED", label: "Completed" },
];

export default async function RequestStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const prisma = getPrisma();
  const request = await prisma.serviceRequest.findUnique({
    where: { id },
    include: {
      subcategory: { include: { category: true } },
      invites: {
        include: {
          vendor: true,
          bid: true,
        },
      },
      booking: true,
    },
  });

  if (!request) notFound();

  const hasBids = request.invites.some(
    (i) => i.bid && i.bid.status === "SUBMITTED"
  );
  const currentStepIndex = statusSteps.findIndex((s) => s.key === request.status);
  const typical = await prisma.pricingTypical.findFirst({
    where: {
      marketId: request.marketId,
      subcategoryId: request.subcategoryId,
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Request: {request.subcategory.category.name} → {request.subcategory.name}
        </h1>
        <p className="text-gray-600 mb-6">ZIP: {request.zip}</p>

        {/* Status tracker */}
        <div className="card p-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-4">Status</h2>
          <div className="flex items-center gap-2">
            {statusSteps.map((step, i) => (
              <div key={step.key} className="flex items-center">
                <div
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                    ${i <= currentStepIndex ? "bg-ally-primary text-white" : "bg-gray-200 text-gray-500"}
                  `}
                >
                  {i + 1}
                </div>
                <span className="ml-1 text-sm text-gray-600">{step.label}</span>
                {i < statusSteps.length - 1 && (
                  <div className="w-8 h-0.5 bg-gray-200 mx-1" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Typical price (before/after bids) */}
        <div className="card p-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-2">Typical price</h2>
          {typical ? (
            <p className="text-lg">
              {formatPrice(typical.lowCents)} – {formatPrice(typical.highCents)}
            </p>
          ) : (
            <p className="text-gray-500">Price range will appear once we have data for this service.</p>
          )}
          <p className="text-sm text-gray-500 mt-1">
            Ally guarantees we seek the best matched pricing options.
          </p>
        </div>

        {hasBids ? (
          <div className="card p-6">
            <h2 className="font-medium text-gray-900 mb-4">Your bids</h2>
            <p className="text-sm text-gray-600 mb-4">
              Compare pros and select one. Contact details stay private until you book.
            </p>
            <Link href={`/bids/${request.id}`}>
              <Button>View & compare bids</Button>
            </Link>
          </div>
        ) : (
          <div className="card p-6 bg-ally-surface">
            <p className="text-gray-600">
              Request submitted—Ally is inviting top pros now. We’ll notify you when bids arrive.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
