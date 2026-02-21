"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AdminVendorApproval({
  vendorId,
  status,
}: {
  vendorId: string;
  status: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const update = async (newStatus: "APPROVED" | "REJECTED") => {
    setLoading(true);
    try {
      await fetch("/api/admin/vendors/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId, status: newStatus }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  if (status !== "PENDING") return null;

  return (
    <div className="flex gap-2">
      <Button size="sm" variant="primary" onClick={() => update("APPROVED")} disabled={loading}>
        Approve
      </Button>
      <Button size="sm" variant="secondary" onClick={() => update("REJECTED")} disabled={loading}>
        Reject
      </Button>
    </div>
  );
}
