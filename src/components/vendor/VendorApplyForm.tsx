"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, User, Briefcase, MapPin } from "lucide-react";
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

  const inputClass =
    "h-12 rounded-lg border border-gray-300 bg-gray-50/50 pl-10 text-gray-900 placeholder:text-gray-500 focus:border-ally-accent focus:ring-1 focus:ring-ally-accent";

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <div>
        <Label htmlFor="vendor-email" className="text-sm font-medium text-gray-700">
          Email
        </Label>
        <div className="relative mt-1">
          <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
          <Input
            id="vendor-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            required
          />
        </div>
      </div>
      <div>
        <Label htmlFor="vendor-name" className="text-sm font-medium text-gray-700">
          Full name
        </Label>
        <div className="relative mt-1">
          <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
          <Input
            id="vendor-name"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            required
          />
        </div>
      </div>
      <div>
        <Label htmlFor="vendor-business" className="text-sm font-medium text-gray-700">
          Business / brand name <span className="text-gray-400">(optional)</span>
        </Label>
        <div className="relative mt-1">
          <Briefcase className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
          <Input
            id="vendor-business"
            placeholder="Your business name"
            value={businessAlias}
            onChange={(e) => setBusinessAlias(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="vendor-zip" className="text-sm font-medium text-gray-700">
          Your primary ZIP
        </Label>
        <div className="relative mt-1">
          <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
          <Input
            id="vendor-zip"
            placeholder="30308"
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
            maxLength={5}
            inputMode="numeric"
            className={inputClass}
            required
          />
        </div>
      </div>
      <div>
        <Label className="text-sm font-medium text-gray-700">
          Services you offer <span className="font-normal text-gray-500">(select all that apply)</span>
        </Label>
        <div className="mt-2 flex max-h-48 flex-wrap gap-2 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50/30 p-3">
          {categories.flatMap((c) =>
            c.subcategories.map((s) => {
              const selected = subcategoryIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleSub(s.id)}
                  className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    selected
                      ? "border-ally-accent bg-ally-accent/10 text-ally-accent"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                  }`}
                >
                  {s.name}
                </button>
              );
            })
          )}
        </div>
      </div>
      <Button
        type="submit"
        disabled={submitting}
        className="h-12 w-full rounded-lg bg-[#377d8c] text-base font-semibold text-white hover:bg-[#2d6a78]"
      >
        {submitting ? "Submitting..." : "Get started"}
      </Button>
    </form>
  );
}
