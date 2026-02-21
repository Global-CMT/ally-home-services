import Link from "next/link";
import {
  Sparkles,
  Bug,
  TreeDeciduous,
  Wrench,
  Droplets,
  Zap,
  Thermometer,
  Refrigerator,
  Paintbrush,
  LayoutGrid,
  Trash2,
  KeyRound,
  Fence,
  Home,
} from "lucide-react";
import { formatPriceRange } from "@/lib/utils";
import type { ServiceCategory, Subcategory } from "@prisma/client";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  "cleaning": Sparkles,
  "pest-control": Bug,
  "lawn-outdoor": TreeDeciduous,
  "outdoor-structures": Fence,
  "renovation": Home,
  "handyman": Wrench,
  "plumbing": Droplets,
  "electrical": Zap,
  "hvac": Thermometer,
  "appliance-repair": Refrigerator,
  "painting": Paintbrush,
  "flooring": LayoutGrid,
  "junk-removal": Trash2,
  "locks-security": KeyRound,
};

type CatWithSubs = ServiceCategory & { subcategories: Subcategory[] };

export function ServiceGrid({
  categories,
  typicalMap,
}: {
  categories: CatWithSubs[];
  typicalMap: Record<string, { low: number; high: number }>;
}) {
  const tiles: { href: string; name: string; categoryName: string; icon: React.ComponentType<{ className?: string }>; typical?: string }[] = [];
  for (const cat of categories ?? []) {
    const Icon = iconMap[cat.slug] ?? Wrench;
    const subs = Array.isArray(cat.subcategories) ? cat.subcategories : [];
    for (const sub of subs.slice(0, 4)) {
      const typical = typicalMap[sub.id];
      tiles.push({
        href: `/request?zip=&category=${cat.slug}&subcategory=${sub.slug}`,
        name: sub.name,
        categoryName: cat.name,
        icon: Icon,
        typical: typical ? formatPriceRange(typical.low, typical.high) : undefined,
      });
    }
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {tiles.map((t) => (
        <Link
          key={t.href + t.name}
          href={t.href}
          className="card flex flex-col items-center p-6 hover:shadow-md transition-shadow"
        >
          <t.icon className="h-10 w-10 text-ally-accent mb-2" />
          <span className="font-medium text-gray-900 text-center">{t.name}</span>
          {t.typical && (
            <span className="text-sm text-ally-muted mt-1">Typical: {t.typical}</span>
          )}
        </Link>
      ))}
    </div>
  );
}
