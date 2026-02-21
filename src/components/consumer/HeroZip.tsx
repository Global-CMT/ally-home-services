"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isZipInLaunchArea } from "@/lib/market";
import { trackEvent } from "@/lib/analytics";

export function HeroZip() {
  const [zip, setZip] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = zip.replace(/\D/g, "").slice(0, 5);
    if (normalized.length < 5) {
      setError("Enter a valid 5-digit ZIP code");
      return;
    }
    if (!isZipInLaunchArea(normalized)) {
      setError("We're not in your area yet. We're currently serving Metro Atlanta.");
      return;
    }
    setError(null);
    trackEvent("zip_entered", { zip: normalized });
    router.push(`/request?zip=${normalized}`);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
      <Input
        type="text"
        inputMode="numeric"
        placeholder="Enter ZIP code"
        value={zip}
        onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
        className="h-12 text-center text-lg"
        maxLength={5}
      />
      <Button type="submit" size="lg" className="h-12 px-8">
        Get Matched in 60 Seconds
      </Button>
      {error && (
        <p className="text-sm text-red-200 w-full text-center sm:col-span-2">{error}</p>
      )}
    </form>
  );
}
