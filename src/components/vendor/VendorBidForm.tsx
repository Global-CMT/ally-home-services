"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import type { Bid } from "@prisma/client";

export function VendorBidForm({
  inviteId,
  existingBid,
  typicalLow,
  typicalHigh,
}: {
  inviteId: string;
  existingBid: Bid | null;
  typicalLow?: number;
  typicalHigh?: number;
}) {
  const router = useRouter();
  const [amountCents, setAmountCents] = useState(
    existingBid ? String(Math.round(existingBid.amountCents / 100)) : ""
  );
  const [notes, setNotes] = useState(existingBid?.notes ?? "");
  const [valueAdd, setValueAdd] = useState(existingBid?.valueAdd ?? "");
  const [outOfTypicalReason, setOutOfTypicalReason] = useState(existingBid?.outOfTypicalReason ?? "");
  const [submitting, setSubmitting] = useState(false);

  const amountNum = parseInt(amountCents, 10) * 100;
  const isOutOfTypical =
    typicalLow != null &&
    typicalHigh != null &&
    (amountNum < typicalLow || amountNum > typicalHigh);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cents = Math.round(parseFloat(amountCents || "0") * 100);
    if (cents <= 0) {
      alert("Enter a valid price.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/vendor/bid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inviteId,
          amountCents: cents,
          notes,
          valueAdd: valueAdd || undefined,
          outOfTypicalReason: isOutOfTypical ? outOfTypicalReason : undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to submit bid");
      }
      trackEvent("vendor_bid_submitted", { inviteId });
      router.push("/vendor/invites");
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {typicalLow != null && typicalHigh != null && (
        <p className="text-sm text-gray-600">
          Typical range: {formatPrice(typicalLow)} – {formatPrice(typicalHigh)}
        </p>
      )}
      <div>
        <Label>Your price ($)</Label>
        <Input
          type="number"
          min="0"
          step="1"
          value={amountCents}
          onChange={(e) => setAmountCents(e.target.value)}
          placeholder="150"
        />
      </div>
      {isOutOfTypical && (
        <div>
          <Label>Reason for price outside typical range (required)</Label>
          <Input
            value={outOfTypicalReason}
            onChange={(e) => setOutOfTypicalReason(e.target.value)}
            placeholder="e.g. large scope, premium materials"
          />
        </div>
      )}
      <div>
        <Label>Notes to customer</Label>
        <textarea
          className="input-field min-h-[80px]"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Brief message and availability"
        />
      </div>
      <div>
        <Label>Value add (optional)</Label>
        <Input
          value={valueAdd}
          onChange={(e) => setValueAdd(e.target.value)}
          placeholder="e.g. free follow-up visit"
        />
      </div>
      <Button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : existingBid ? "Update bid" : "Submit bid"}
      </Button>
    </form>
  );
}
