import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatPriceRange(lowCents: number, highCents: number): string {
  return `${formatPrice(lowCents)}–${formatPrice(highCents)}`;
}

/** Remove parenthetical content from service names; e.g. "House Cleaning (recurring/deep)" → "House Cleaning" */
export function stripParenthetical(name: string): string {
  if (typeof name !== "string") return "";
  return name.replace(/\s*\([^)]*\)/g, "").trim();
}
