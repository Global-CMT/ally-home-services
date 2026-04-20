import type { PrismaClient } from "@prisma/client";
import {
  loadTaxonomyFromJson,
  intakeTypeToDb,
} from "../src/lib/load-taxonomy";
import type { IntakeQuestionSeed } from "../src/lib/taxonomy-schema";

const DEFAULT_LOW_CENTS = 5000;
const DEFAULT_HIGH_CENTS = 75000;

function tagToSlug(tag: string): string {
  return tag.replace(/\s+/g, "-").toLowerCase().replace(/_/g, "-");
}

/** Returns subcategory ids (for demo vendor) if JSON was loaded; otherwise null. */
export async function seedTaxonomyFromJson(
  prisma: PrismaClient,
  marketId: string
): Promise<{ subcategoryIds: string[] } | null> {
  const taxonomy = loadTaxonomyFromJson();
  if (!taxonomy) return null;
  const subcategoryIds: string[] = [];

  for (let cIdx = 0; cIdx < taxonomy.categories.length; cIdx++) {
    const cat = taxonomy.categories[cIdx];
    const category = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      create: {
        slug: cat.slug,
        name: cat.name,
        description: cat.description ?? null,
        sortOrder: cat.sortOrder,
      },
      update: {
        name: cat.name,
        description: cat.description ?? null,
        sortOrder: cat.sortOrder,
      },
    });

    for (let sIdx = 0; sIdx < cat.subcategories.length; sIdx++) {
      const sub = cat.subcategories[sIdx];
      const subcategory = await prisma.subcategory.upsert({
        where: { categoryId_slug: { categoryId: category.id, slug: sub.slug } },
        create: {
          categoryId: category.id,
          slug: sub.slug,
          name: sub.displayName,
          description: sub.description ?? null,
          quoteOnly: sub.quoteOnly ?? false,
          requirePhotoUpload: sub.requirePhotos ?? false,
          sortOrder: sIdx,
        },
        update: {
          name: sub.displayName,
          description: sub.description ?? null,
          quoteOnly: sub.quoteOnly ?? false,
          requirePhotoUpload: sub.requirePhotos ?? false,
          sortOrder: sIdx,
        },
      });

      const tagSlugs = new Set<string>();
      for (const tagName of sub.tags) {
        const slug = tagToSlug(tagName);
        if (!slug || tagSlugs.has(slug)) continue;
        tagSlugs.add(slug);
        await prisma.tag.upsert({
          where: { subcategoryId_slug: { subcategoryId: subcategory.id, slug } },
          create: { subcategoryId: subcategory.id, slug, name: tagName },
          update: { name: tagName },
        });
      }

      const jsonQuestionKeys = new Set(
        sub.intakeQuestions.map((qu) => (qu as IntakeQuestionSeed).id)
      );
      for (let qIdx = 0; qIdx < sub.intakeQuestions.length; qIdx++) {
        const q = sub.intakeQuestions[qIdx] as IntakeQuestionSeed;
        let optionsJson: string | null = null;
        if (q.options?.length) {
          optionsJson = JSON.stringify(q.options.map((o) => ({ value: o.value, label: o.label })));
        } else if (q.type === "yes_no") {
          optionsJson = JSON.stringify([
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]);
        }
        const validationPayload: Record<string, unknown> = {};
        if (q.min != null || q.max != null) {
          validationPayload.min = q.min;
          validationPayload.max = q.max;
        }
        if (q.mapping) validationPayload.mapping = q.mapping;
        const validationJson =
          Object.keys(validationPayload).length > 0 ? JSON.stringify(validationPayload) : null;
        const displayIfJson = q.conditional
          ? JSON.stringify({
              fieldKey: q.conditional.dependsOnQuestionId,
              op: "EQUALS" as const,
              value: q.conditional.showIfEquals,
            })
          : null;
        await prisma.intakeQuestion.upsert({
          where: { subcategoryId_key: { subcategoryId: subcategory.id, key: q.id } },
          create: {
            subcategoryId: subcategory.id,
            key: q.id,
            label: q.label,
            helpText: q.helpText ?? null,
            type: intakeTypeToDb(q.type),
            options: optionsJson,
            required: q.required,
            sortOrder: qIdx,
            validation: validationJson,
            displayIf: displayIfJson,
          },
          update: {
            label: q.label,
            helpText: q.helpText ?? null,
            type: intakeTypeToDb(q.type),
            options: optionsJson,
            required: q.required,
            sortOrder: qIdx,
            validation: validationJson,
            displayIf: displayIfJson,
          },
        });
      }
      // Remove intake questions that are no longer in the JSON (stale keys from previous seed/legacy)
      await prisma.intakeQuestion.deleteMany({
        where: {
          subcategoryId: subcategory.id,
          key: { notIn: [...jsonQuestionKeys] },
        },
      });
    }
  }
  return { subcategoryIds };
}
