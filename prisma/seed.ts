import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { seedTaxonomyFromJson } from "./seed-taxonomy-from-json";
import {
  ALLY_SEED,
  MARKET_KEY_TO_SLUG,
  wizardFieldTypeToIntakeType,
} from "./seed-data/taxonomy";
import type { WizardFieldSeed, WizardStepSeed } from "./seed-data/taxonomy";

const prisma = new PrismaClient();

function keyToSlug(key: string): string {
  return key.replace(/_/g, "-");
}

function paymentModeFromSeed(
  mode: "REQUEST_ONLY" | "DEPOSIT_HOLD" | "PAY_THROUGH_ALLY_ESCROW"
): "REQUEST_ONLY" | "DEPOSIT_HOLD" | "PAY_THROUGH_ALLY" {
  if (mode === "PAY_THROUGH_ALLY_ESCROW") return "PAY_THROUGH_ALLY";
  return mode;
}

async function main() {
  const marketSlugByKey: Record<string, string> = {};

  // ---- Markets ----
  for (const m of ALLY_SEED.markets) {
    const slug = MARKET_KEY_TO_SLUG[m.key] ?? keyToSlug(m.key);
    marketSlugByKey[m.key] = slug;
    await prisma.market.upsert({
      where: { slug },
      create: {
        name: m.name,
        slug,
        centerZip: "30303",
        radiusMiles: m.radiusMilesDefault,
        active: m.isActive,
      },
      update: {
        name: m.name,
        radiusMiles: m.radiusMilesDefault,
        active: m.isActive,
      },
    });
  }

  const atlantaMarket = await prisma.market.findFirst({
    where: { slug: marketSlugByKey["atl_metro"] ?? "metro-atlanta" },
  });
  if (!atlantaMarket) throw new Error("Market not found");

  await prisma.geoRule.upsert({
    where: { marketId: atlantaMarket.id },
    create: { marketId: atlantaMarket.id, zipPrefix: "303", active: true },
    update: {},
  });

  let subcategoryIds: { id: string }[] = [];

  // ---- Taxonomy: prefer JSON seed (src/data/services-taxonomy.seed.json), else ALLY_SEED ----
  const jsonSeedResult = await seedTaxonomyFromJson(prisma, atlantaMarket.id);
  if (jsonSeedResult) {
    subcategoryIds = jsonSeedResult.subcategoryIds.map((id) => ({ id }));
    console.log("Taxonomy loaded from services-taxonomy.seed.json");
  } else {
  // ---- Categories & Subcategories (ALLY_SEED) ----
  for (const cat of ALLY_SEED.categories) {
    const categorySlug = keyToSlug(cat.key);
    const category = await prisma.serviceCategory.upsert({
      where: { slug: categorySlug },
      create: {
        slug: categorySlug,
        name: cat.name,
        description: cat.description ?? null,
        icon: cat.icon ?? null,
        sortOrder: cat.sortOrder,
      },
      update: {
        name: cat.name,
        description: cat.description ?? null,
        icon: cat.icon ?? null,
        sortOrder: cat.sortOrder,
      },
    });

    for (const sub of cat.subcategories) {
      const subSlug = keyToSlug(sub.key);
      const subcategory = await prisma.subcategory.upsert({
        where: { categoryId_slug: { categoryId: category.id, slug: subSlug } },
        create: {
          categoryId: category.id,
          slug: subSlug,
          name: sub.name,
          description: sub.description ?? null,
          quoteOnly: sub.partnered,
          paymentModeDefault: paymentModeFromSeed(sub.paymentPolicy.mode),
          requirePhotoUpload: sub.requirePhotoUpload,
          sortOrder: sub.sortOrder,
        },
        update: {
          name: sub.name,
          description: sub.description ?? null,
          quoteOnly: sub.partnered,
          paymentModeDefault: paymentModeFromSeed(sub.paymentPolicy.mode),
          requirePhotoUpload: sub.requirePhotoUpload,
          sortOrder: sub.sortOrder,
        },
      });
      subcategoryIds.push({ id: subcategory.id });

      // ---- Tags ----
      const tagSlugs = new Set<string>();
      for (const tagName of sub.tags ?? []) {
        const slug = tagName.replace(/\s+/g, "-").toLowerCase().replace(/_/g, "-");
        if (!slug || tagSlugs.has(slug)) continue;
        tagSlugs.add(slug);
        await prisma.tag.upsert({
          where: { subcategoryId_slug: { subcategoryId: subcategory.id, slug } },
          create: { subcategoryId: subcategory.id, slug, name: tagName },
          update: { name: tagName },
        });
      }

      // ---- Intake questions (flatten wizard steps -> fields) ----
      const steps = (sub.wizard?.steps ?? []).slice().sort(
        (a: WizardStepSeed, b: WizardStepSeed) => a.sortOrder - b.sortOrder
      );
      for (const step of steps) {
        const fields = (step.fields ?? []).slice().sort(
          (a: WizardFieldSeed, b: WizardFieldSeed) => a.sortOrder - b.sortOrder
        );
        for (const field of fields) {
          const optionsJson = field.options
            ? JSON.stringify(
                field.options
                  .slice()
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((o) => ({ value: o.value, label: o.label }))
              )
            : null;
          const validationJson = field.validation
            ? JSON.stringify(field.validation)
            : null;
          const displayIfJson = field.displayIf
            ? JSON.stringify(field.displayIf)
            : null;
          await prisma.intakeQuestion.upsert({
            where: { subcategoryId_key: { subcategoryId: subcategory.id, key: field.key } },
            create: {
              subcategoryId: subcategory.id,
              key: field.key,
              label: field.label,
              helpText: field.helpText ?? null,
              type: wizardFieldTypeToIntakeType(field.type),
              options: optionsJson,
              required: field.required,
              sortOrder: step.sortOrder * 100 + field.sortOrder,
              validation: validationJson,
              displayIf: displayIfJson,
              stepKey: step.key,
            },
            update: {
              label: field.label,
              helpText: field.helpText ?? null,
              type: wizardFieldTypeToIntakeType(field.type),
              options: optionsJson,
              required: field.required,
              sortOrder: step.sortOrder * 100 + field.sortOrder,
              validation: validationJson,
              displayIf: displayIfJson,
              stepKey: step.key,
            },
          });
        }
      }

      // ---- Pricing typical (per market from typicalPriceByMarket) ----
      for (const typical of sub.typicalPriceByMarket ?? []) {
        const marketSlug = MARKET_KEY_TO_SLUG[typical.marketKey] ?? keyToSlug(typical.marketKey);
        const market = await prisma.market.findUnique({ where: { slug: marketSlug } });
        if (!market) continue;
        await prisma.pricingTypical.upsert({
          where: { marketId_subcategoryId: { marketId: market.id, subcategoryId: subcategory.id } },
          create: {
            marketId: market.id,
            subcategoryId: subcategory.id,
            lowCents: typical.typicalLowCents,
            highCents: typical.typicalHighCents,
          },
          update: {
            lowCents: typical.typicalLowCents,
            highCents: typical.typicalHighCents,
          },
        });
        await prisma.pricingBandRule.upsert({
          where: { marketId_subcategoryId: { marketId: market.id, subcategoryId: subcategory.id } },
          create: {
            marketId: market.id,
            subcategoryId: subcategory.id,
            lowCents: Math.round(typical.typicalLowCents * 0.8),
            typicalLowCents: typical.typicalLowCents,
            typicalHighCents: typical.typicalHighCents,
            highCents: Math.round(typical.typicalHighCents * 1.2),
          },
          update: {},
        });
      }
    }
  }
  }

  // ---- Subscription plan ----
  await prisma.subscriptionPlan.upsert({
    where: { slug: "pro" },
    create: {
      slug: "pro",
      name: "Pro",
      priceCents: 2999,
      inviteLimit: 50,
      firstLookMinutes: 60,
      pplDiscountPercent: 20,
      commissionDiscountPercent: 20,
    },
    update: {},
  });

  // ---- Admin user ----
  await prisma.user.upsert({
    where: { email: "admin@allyhomeserv.com" },
    create: {
      email: "admin@allyhomeserv.com",
      name: "Admin",
      role: "ADMIN",
      passwordHash: await hash("password", 10),
    },
    update: {},
  });

  // ---- Demo vendor ----
  const vendor1User = await prisma.user.upsert({
    where: { email: "pro@example.com" },
    create: {
      email: "pro@example.com",
      name: "Jamie P.",
      role: "VENDOR",
      passwordHash: await hash("password", 10),
    },
    update: {},
  });

  const subIdsForVendor = subcategoryIds.slice(0, 6).map((s) => s.id);
  await prisma.vendorProfile.upsert({
    where: { publicId: "v_ally_demo_pro_1" },
    create: {
      userId: vendor1User.id,
      status: "APPROVED",
      displayName: "Jamie P.",
      businessAlias: "JP Handyman",
      bio: "Licensed handyman. TV mounting, drywall, faucets.",
      coverageZip: "30308",
      coverageRadiusMiles: 25,
      publicId: "v_ally_demo_pro_1",
      serviceAreas: {
        create: subIdsForVendor.map((subcategoryId) => ({
          subcategoryId,
          monetizationType: "PAY_PER_LEAD" as const,
        })),
      },
    },
    update: { status: "APPROVED" },
  });

  // ---- Admin settings ----
  await prisma.adminSettings.upsert({
    where: { marketId_key: { marketId: atlantaMarket.id, key: "invite_count_per_request" } },
    create: { marketId: atlantaMarket.id, key: "invite_count_per_request", value: "5" },
    update: {},
  });
  await prisma.adminSettings.upsert({
    where: { marketId_key: { marketId: atlantaMarket.id, key: "response_window_hours" } },
    create: { marketId: atlantaMarket.id, key: "response_window_hours", value: "48" },
    update: {},
  });

  console.log("Seed complete.", jsonSeedResult ? "Taxonomy from JSON." : `Ally seed version: ${ALLY_SEED.version}`);
  console.log("Market:", atlantaMarket.id);
  console.log("Admin: admin@allyhomeserv.com / password");
  console.log("Vendor: pro@example.com / password");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
