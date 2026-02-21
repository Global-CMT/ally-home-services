"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackEvent } from "@/lib/analytics";
import type { ServiceCategory, Subcategory } from "@prisma/client";

type CatWithSubs = ServiceCategory & { subcategories: Subcategory[] };

export function VendorApplyForm({ categories }: { categories: CatWithSubs[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [businessAlias, setBusinessAlias] = useState("");
  const [zip, setZip] = useState("");
  const [subcategoryIds, setSubcategoryIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const toggleSub = (id: string) => {
    setSubcategoryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    trackEvent("vendor_apply_start");
    try {
      const res = await fetch("/api/vendor/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name,
          businessAlias: businessAlias || undefined,
          zip,
          subcategoryIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      router.push("/vendor/onboarding?pending=1");
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label>Email</Label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <Label>Full name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <Label>Business / brand name (optional)</Label>
        <Input value={businessAlias} onChange={(e) => setBusinessAlias(e.target.value)} />
      </div>
      <div>
        <Label>Your primary ZIP</Label>
        <Input
          value={zip}
          onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
          maxLength={5}
          required
        />
      </div>
      <div>
        <Label>Services you offer (select all that apply)</Label>
        <div className="mt-2 grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
          {categories.flatMap((c) =>
            c.subcategories.map((s) => (
              <label key={s.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={subcategoryIds.includes(s.id)}
                  onChange={() => toggleSub(s.id)}
                />
                <span className="text-sm">{c.name} → {s.name}</span>
              </label>
            ))
          )}
        </div>
      </div>
      <Button type="submit" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit application"}
      </Button>
    </form>
  );
}
