/**
 * Ally Home Services — Taxonomy + Wizard Intake Schema (Cursor/Prisma seed-ready)
 *
 * How to use:
 * 1) Copy this file into /prisma/seed-data/taxonomy.ts (or .json if you prefer).
 * 2) Your seed script upserts:
 *    - markets
 *    - categories
 *    - subcategories
 *    - tags (many-to-many with subcategories)
 *    - intakeQuestions (ordered, typed, conditionally shown)
 *
 * Notes:
 * - "Typical Price" is stored per Market+Subcategory as a range and shown pre-intake.
 * - "Confidence Band" is computed/displayed post-bids (you already specified).
 * - Partnered services: requirePhotoUpload=true and usually paymentMode=REQUEST_ONLY or DEPOSIT_HOLD.
 */

export type AllySeed = {
  version: string;
  markets: Array<{
    key: string;
    name: string;
    country: "US";
    state: string;
    primaryCity: string;
    center: { lat: number; lng: number };
    radiusMilesDefault: number;
    zipAllowlist?: string[];
    isActive: boolean;
  }>;
  categories: Array<{
    key: string;
    name: string;
    description?: string;
    icon?: string;
    sortOrder: number;
    subcategories: Array<SubcategorySeed>;
  }>;
};

export type SubcategorySeed = {
  key: string;
  name: string;
  description?: string;
  tags: string[];
  sortOrder: number;
  partnered: boolean;
  requirePhotoUpload: boolean;
  allowOffPlatformIdentity: false;
  paymentPolicy: {
    mode: "REQUEST_ONLY" | "DEPOSIT_HOLD" | "PAY_THROUGH_ALLY_ESCROW";
    depositRules?: {
      enabled: boolean;
      percent?: number;
      flatCents?: number;
      refundableUntilHoursBefore?: number;
      notes?: string;
    };
    escrowRules?: {
      enabled: boolean;
      milestoneStyle: "NONE" | "SINGLE_RELEASE" | "MILESTONES";
      notes?: string;
    };
  };
  typicalPriceByMarket: Array<{
    marketKey: string;
    currency: "USD";
    typicalLowCents: number;
    typicalHighCents: number;
    unitLabel?: string;
    disclaimer?: string;
  }>;
  wizard: {
    introCopy?: string;
    steps: WizardStepSeed[];
  };
};

export type WizardStepSeed = {
  key: string;
  title: string;
  description?: string;
  sortOrder: number;
  fields: WizardFieldSeed[];
};

export type WizardFieldSeed = {
  key: string;
  label: string;
  helpText?: string;
  type:
    | "ZIP"
    | "ADDRESS"
    | "TEXT"
    | "TEXTAREA"
    | "PHONE"
    | "EMAIL"
    | "NUMBER"
    | "CURRENCY_RANGE"
    | "SINGLE_SELECT"
    | "MULTI_SELECT"
    | "YES_NO"
    | "DATE_RANGE"
    | "TIME_WINDOW"
    | "FILE_UPLOAD"
    | "SCHEDULE_WINDOW"
    | "BUDGET_RANGE";
  required: boolean;
  sortOrder: number;
  validation?: {
    min?: number;
    max?: number;
    regex?: string;
    maxFiles?: number;
    allowedMimeTypes?: string[];
  };
  options?: Array<{
    value: string;
    label: string;
    sortOrder: number;
  }>;
  displayIf?: {
    fieldKey: string;
    op: "EQUALS" | "NOT_EQUALS" | "IN" | "NOT_IN" | "TRUE" | "FALSE";
    value?: string | string[] | boolean;
  };
};

/** Market key in seed -> slug in DB (for backward compatibility) */
export const MARKET_KEY_TO_SLUG: Record<string, string> = {
  atl_metro: "metro-atlanta",
};

/** Map wizard field type to IntakeQuestion type */
export function wizardFieldTypeToIntakeType(
  type: WizardFieldSeed["type"]
): string {
  switch (type) {
    case "ZIP":
      return "zip";
    case "ADDRESS":
      return "address";
    case "TEXT":
      return "text";
    case "TEXTAREA":
      return "textarea";
    case "PHONE":
      return "phone";
    case "EMAIL":
      return "email";
    case "NUMBER":
      return "number";
    case "SINGLE_SELECT":
    case "YES_NO":
    case "BUDGET_RANGE":
      return "select";
    case "MULTI_SELECT":
      return "multiselect";
    case "FILE_UPLOAD":
      return "photo";
    case "SCHEDULE_WINDOW":
      return "schedule";
    case "CURRENCY_RANGE":
    case "DATE_RANGE":
    case "TIME_WINDOW":
    default:
      return "text";
  }
}

export { ALLY_SEED } from "./ally-seed-data";
