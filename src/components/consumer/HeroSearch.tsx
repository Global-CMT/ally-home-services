"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isZipInLaunchArea } from "@/lib/zip";
import { trackEvent } from "@/lib/analytics";
import { stripParenthetical } from "@/lib/utils";

export type ServiceOption = {
  categorySlug: string;
  categoryName: string;
  subcategorySlug: string;
  subcategoryName: string;
};

const MAX_SUGGESTIONS = 8;

/** Hero popular pills: label + category/subcategory for request. */
const POPULAR_PILLS: { label: string; categorySlug: string; subcategorySlug: string }[] = [
  { label: "Cleaning", categorySlug: "cleaning-air-quality", subcategorySlug: "house-maid-cleaning" },
  { label: "HVAC", categorySlug: "hvac", subcategorySlug: "hvac-tuneup-maintenance" },
  { label: "Lawn Care", categorySlug: "lawn-outdoor", subcategorySlug: "lawn-care-mowing" },
  { label: "Handyman", categorySlug: "handyman-light-carpentry", subcategorySlug: "handyman-general" },
  { label: "Painters", categorySlug: "painting", subcategorySlug: "interior-painting" },
  { label: "Pressure Washing", categorySlug: "cleaning-air-quality", subcategorySlug: "pressure-washing" },
  { label: "Junk Removal", categorySlug: "junk-removal-moving", subcategorySlug: "junk-removal-haulaway" },
];

/** Fallback when DB has no taxonomy (no seed) so pills always show. */
const FALLBACK_POPULAR_SERVICES: ServiceOption[] = [
  { categorySlug: "cleaning-air-quality", categoryName: "Cleaning & Air Quality", subcategorySlug: "house-maid-cleaning", subcategoryName: "House / Maid Cleaning" },
  { categorySlug: "hvac", categoryName: "HVAC", subcategorySlug: "hvac-tuneup-maintenance", subcategoryName: "HVAC Tune-Up / Maintenance" },
  { categorySlug: "lawn-outdoor", categoryName: "Lawn & Outdoor", subcategorySlug: "lawn-care-mowing", subcategoryName: "Lawn Care / Lawn Mowing (recurring)" },
  { categorySlug: "handyman-light-carpentry", categoryName: "Handyman & Light Carpentry", subcategorySlug: "handyman-general", subcategoryName: "Handyman (general repairs / small jobs)" },
  { categorySlug: "painting", categoryName: "Painting", subcategorySlug: "interior-painting", subcategoryName: "Interior Painting" },
  { categorySlug: "cleaning-air-quality", categoryName: "Cleaning & Air Quality", subcategorySlug: "pressure-washing", subcategoryName: "Pressure Washing" },
  { categorySlug: "junk-removal-moving", categoryName: "Junk Removal & Moving", subcategorySlug: "junk-removal-haulaway", subcategoryName: "Junk Removal / Haul-away" },
];

export function HeroSearch({
  serviceOptions,
}: {
  serviceOptions: ServiceOption[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [zip, setZip] = useState("");
  const [selectedService, setSelectedService] = useState<ServiceOption | null>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [locationStatus, setLocationStatus] = useState<"idle" | "loading" | "done" | "denied">("idle");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Device location: get lat/lng then reverse geocode to ZIP
  useEffect(() => {
    if (locationStatus !== "idle" || !navigator?.geolocation) return;
    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `/api/geocode?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`
          );
          if (!res.ok) return;
          const data = await res.json();
          if (data.zip) {
            setZip(String(data.zip).replace(/\D/g, "").slice(0, 5));
            trackEvent("location_detected", { zip: data.zip });
          }
        } catch {
          // ignore
        } finally {
          setLocationStatus("done");
        }
      },
      () => setLocationStatus("denied"),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, [locationStatus]);

  const normalizedQuery = query.trim().toLowerCase();
  const suggestions =
    normalizedQuery.length < 1
      ? []
      : serviceOptions
          .filter(
            (o) =>
              o.subcategoryName.toLowerCase().includes(normalizedQuery) ||
              o.categoryName.toLowerCase().includes(normalizedQuery)
          )
          .slice(0, MAX_SUGGESTIONS);

  // Resolve each pill to full ServiceOption (for request); use DB when present else fallback
  const popularServices: { option: ServiceOption; label: string }[] = POPULAR_PILLS.map((pill) => {
    const fromDb = serviceOptions.find(
      (o) => o.categorySlug === pill.categorySlug && o.subcategorySlug === pill.subcategorySlug
    );
    const fromFallback = FALLBACK_POPULAR_SERVICES.find(
      (f) => f.categorySlug === pill.categorySlug && f.subcategorySlug === pill.subcategorySlug
    );
    const option = fromDb ?? fromFallback!;
    return { option, label: pill.label };
  }).filter((p) => p.option);

  const handleSelectService = (opt: ServiceOption) => {
    setSelectedService(opt);
    setQuery(stripParenthetical(opt.subcategoryName));
    setSuggestionsOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedZip = zip.replace(/\D/g, "").slice(0, 5);
    if (normalizedZip.length < 5) {
      setError("Enter a valid 5-digit ZIP code");
      return;
    }
    if (!isZipInLaunchArea(normalizedZip)) {
      setError("We're not in your area yet. We're currently serving Metro Atlanta.");
      return;
    }
    setError(null);
    trackEvent("hero_search", {
      zip: normalizedZip,
      category: selectedService?.categorySlug,
      subcategory: selectedService?.subcategorySlug,
    });
    const params = new URLSearchParams({ zip: normalizedZip });
    if (selectedService) {
      params.set("category", selectedService.categorySlug);
      params.set("subcategory", selectedService.subcategorySlug);
    }
    router.push(`/request?${params.toString()}`);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setSuggestionsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8">
      <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
        Get matched with verified pros
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        Typical pricing upfront. No surprise quotes.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {/* Service search with auto-suggest */}
        <div className="relative" ref={dropdownRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
            <Input
              ref={inputRef}
              type="text"
              placeholder="Describe your project"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSuggestionsOpen(true);
                if (!e.target.value) setSelectedService(null);
              }}
              onFocus={() => suggestions.length > 0 && setSuggestionsOpen(true)}
              className="h-12 pl-10 pr-4 text-base"
              autoComplete="off"
            />
          </div>
          {suggestionsOpen && suggestions.length > 0 && (
            <ul
              className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
              role="listbox"
            >
              {suggestions.map((opt) => (
                <li key={`${opt.categorySlug}-${opt.subcategorySlug}`}>
                  <button
                    type="button"
                    role="option"
                    className="w-full px-4 py-2.5 text-left text-sm font-medium text-gray-900 hover:bg-gray-50"
                    onClick={() => handleSelectService(opt)}
                  >
                    {stripParenthetical(opt.subcategoryName)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ZIP with location awareness */}
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
          <Input
            type="text"
            inputMode="numeric"
            placeholder={locationStatus === "loading" ? "Detecting location…" : "ZIP code"}
            value={zip}
            onChange={(e) => {
              setZip(e.target.value.replace(/\D/g, "").slice(0, 5));
              setError(null);
            }}
            className="h-12 pl-10"
            maxLength={5}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {/* Popular services pills */}
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
            Popular services
          </p>
          <div className="flex flex-wrap gap-2">
            {popularServices.map(({ option, label }) => (
              <button
                key={`${option.categorySlug}-${option.subcategorySlug}`}
                type="button"
                onClick={() => handleSelectService(option)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  selectedService?.subcategorySlug === option.subcategorySlug
                    ? "border-ally-accent bg-ally-accent/10 text-ally-accent"
                    : "border-gray-300 bg-gray-50 text-gray-700 hover:border-gray-400 hover:bg-gray-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" size="lg" className="h-12 w-full text-base">
          Search
        </Button>
      </form>
    </div>
  );
}
