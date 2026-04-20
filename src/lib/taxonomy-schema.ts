import { z } from "zod";

/** Intake question types (align with DB + UI) */
export const INTAKE_TYPES = [
  "text",
  "textarea",
  "select",
  "multi_select",
  "number",
  "date",
  "time_window",
  "phone",
  "email",
  "address",
  "yes_no",
  "file_upload",
  "photo_upload",
] as const;

export const intakeTypeSchema = z.enum(INTAKE_TYPES);

const conditionalSchema = z
  .object({
    dependsOnQuestionId: z.string(),
    showIfEquals: z.union([z.string(), z.number(), z.boolean()]).optional(),
    showIfIncludes: z.union([z.string(), z.array(z.string())]).optional(),
  })
  .optional();

const optionSchema = z.object({
  value: z.string(),
  label: z.string(),
});

export const intakeQuestionSeedSchema = z.object({
  id: z.string(),
  label: z.string(),
  helpText: z.string().optional(),
  type: intakeTypeSchema,
  required: z.boolean(),
  options: z.array(optionSchema).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  conditional: conditionalSchema,
  mapping: z.string().optional(),
});

export const subcategorySeedSchema = z.object({
  slug: z.string(),
  displayName: z.string(),
  description: z.string().optional(),
  tags: z.array(z.string()).min(1).max(15),
  intakeQuestions: z.array(intakeQuestionSeedSchema).min(1).max(14),
  quoteOnly: z.boolean().optional(),
  requirePhotos: z.boolean().optional(),
});

export const categorySeedSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string().optional(),
  sortOrder: z.number(),
  subcategories: z.array(subcategorySeedSchema),
});

export const servicesTaxonomySeedSchema = z.object({
  version: z.string(),
  categories: z.array(categorySeedSchema),
});

export type IntakeQuestionSeed = z.infer<typeof intakeQuestionSeedSchema>;
export type SubcategorySeed = z.infer<typeof subcategorySeedSchema>;
export type CategorySeed = z.infer<typeof categorySeedSchema>;
export type ServicesTaxonomySeed = z.infer<typeof servicesTaxonomySeedSchema>;

/** Lead payload for POST /api/leads */
export const leadPayloadSchema = z.object({
  categorySlug: z.string(),
  subcategorySlug: z.string(),
  zip: z.string().length(5).optional(),
  answers: z.record(z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])).optional(),
  contact: z.object({
    name: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email().optional(),
  }).optional(),
  address: z.string().optional(),
  urgency: z.string().optional(),
  scheduleFrom: z.string().optional(),
  scheduleTo: z.string().optional(),
  photoUrls: z.array(z.string()).optional(),
});

export type LeadPayload = z.infer<typeof leadPayloadSchema>;
