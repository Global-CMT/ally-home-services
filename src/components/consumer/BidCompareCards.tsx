"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BadgeCheck, Clock, Star } from "lucide-react";
import type { VendorProfile, Bid, Invite } from "@prisma/client";

type BidWithVendor = {
  invite: Invite & { vendor: VendorProfile };
  bid: Bid;
  vendor: VendorProfile;
};

export function BidCompareCards({
  bids,
  requestId,
}: {
  bids: BidWithVendor[];
  requestId: string;
}) {
  if (bids.length === 0) {
    return (
      <div className="card p-8 text-center text-gray-500">
        No bids yet. We’re inviting pros—check back soon.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {bids.map(({ bid, vendor }) => (
        <div key={bid.id} className="card p-6 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/vendor/${vendor.publicId}`}
              className="font-medium text-ally-primary hover:underline"
            >
              {vendor.displayName}
              {vendor.businessAlias ? ` · ${vendor.businessAlias}` : ""}
            </Link>
            <span className="text-lg font-semibold">{formatPrice(bid.amountCents)}</span>
          </div>
          <div className="flex gap-2 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-0.5">
              <BadgeCheck className="h-3.5 w-3" /> Verified
            </span>
            <span className="flex items-center gap-0.5">
              <Clock className="h-3.5 w-3" /> Responds fast
            </span>
          </div>
          {bid.notes && (
            <p className="mt-3 text-sm text-gray-600 line-clamp-2">{bid.notes}</p>
          )}
          {bid.scheduleFrom && (
            <p className="mt-2 text-sm text-gray-500">
              Available: {new Date(bid.scheduleFrom).toLocaleDateString()}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <Link href={`/vendor/${vendor.publicId}`}>
              <Button variant="secondary" size="sm">View profile</Button>
            </Link>
            <form action={`/api/booking/select`} method="POST" className="inline">
              <input type="hidden" name="requestId" value={requestId} />
              <input type="hidden" name="bidId" value={bid.id} />
              <Button type="submit" size="sm">Select & book</Button>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
