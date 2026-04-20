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
  "cleaning-air-quality": Sparkles,
  "cleaning": Sparkles,
  "hvac": Thermometer,
  "lawn-outdoor": TreeDeciduous,
  "handyman-light-carpentry": Wrench,
  "handyman": Wrench,
  "pest-control": Bug,
  "plumbing": Droplets,
  "electrical": Zap,
  "appliances": Refrigerator,
  "appliance-repair": Refrigerator,
  "painting": Paintbrush,
  "flooring-surfaces": LayoutGrid,
  "flooring": LayoutGrid,
  "junk-removal-moving": Trash2,
  "junk-removal": Trash2,
  "locks-security": KeyRound,
};

/** Gradient/background by category for image-style tiles (no photos) */
const tileBgMap: Record<string, string> = {
  "cleaning-air-quality": "from-sky-400/90 to-sky-600",
  "cleaning": "from-sky-400/90 to-sky-600",
  "hvac": "from-slate-400/90 to-slate-600",
  "lawn-outdoor": "from-emerald-500/90 to-emerald-700",
  "handyman-light-carpentry": "from-amber-500/90 to-amber-700",
  "handyman": "from-amber-500/90 to-amber-700",
  "pest-control": "from-rose-500/90 to-rose-700",
  "plumbing": "from-cyan-500/90 to-cyan-700",
  "electrical": "from-yellow-500/90 to-yellow-700",
  "appliances": "from-gray-400/90 to-gray-600",
  "painting": "from-indigo-400/90 to-indigo-600",
  "flooring-surfaces": "from-gray-400/90 to-gray-600",
  "flooring": "from-gray-400/90 to-gray-600",
  "junk-removal-moving": "from-orange-500/90 to-orange-700",
  "junk-removal": "from-orange-500/90 to-orange-700",
  "locks-security": "from-violet-500/90 to-violet-700",
};

type CatWithSubs = ServiceCategory & { subcategories: Subcategory[] };

/** Popular services: exactly these four categories (first sub each). HVAC replaces Concrete & Masonry. */
const POPULAR_CATEGORY_SLUGS = [
  "cleaning-air-quality",
  "hvac",
  "lawn-outdoor",
  "handyman-light-carpentry",
] as const;

export function ServiceGrid({
  categories,
  typicalMap,
}: {
  categories: CatWithSubs[];
  typicalMap: Record<string, { low: number; high: number }>;
}) {
  const tiles: {
    href: string;
    name: string;
    categorySlug: string;
    icon: React.ComponentType<{ className?: string }>;
    typical?: string;
  }[] = [];
  const catList = categories ?? [];
  for (const slug of POPULAR_CATEGORY_SLUGS) {
    const cat = catList.find((c) => c.slug === slug);
    const subs = cat ? (Array.isArray(cat.subcategories) ? cat.subcategories : []) : [];
    const sub = subs[0];
    if (!cat || !sub) continue;
    const Icon = iconMap[cat.slug] ?? Wrench;
    const typical = typicalMap[sub.id];
    tiles.push({
      href: `/request?zip=&category=${cat.slug}&subcategory=${sub.slug}`,
      name: sub.name,
      categorySlug: cat.slug,
      icon: Icon,
      typical: typical ? formatPriceRange(typical.low, typical.high) : undefined,
    });
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {tiles.map((t) => {
        const bgGradient = tileBgMap[t.categorySlug] ?? "from-ally-accent/90 to-ally-primary";
        return (
          <Link
            key={t.href + t.name}
            href={t.href}
            className="group relative overflow-hidden rounded-xl shadow-md hover:shadow-lg transition-shadow aspect-[4/3] min-h-[180px]"
          >
            {/* Image-style background (gradient + subtle icon) */}
            <div className={`absolute inset-0 bg-gradient-to-br ${bgGradient}`}>
              <t.icon className="absolute right-3 top-3 h-12 w-12 text-white/20" aria-hidden />
            </div>
            {/* Dark overlay at bottom for label */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <span className="font-semibold text-white text-left block drop-shadow-sm">
                {t.name}
              </span>
              {t.typical && (
                <span className="text-sm text-white/90 mt-0.5 block">Typical: {t.typical}</span>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
