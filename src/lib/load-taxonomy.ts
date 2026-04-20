import { readFileSync } from "fs";
import { join } from "path";
import {
  servicesTaxonomySeedSchema,
  type ServicesTaxonomySeed,
  type IntakeQuestionSeed,
} from "./taxonomy-schema";

const TAXONOMY_JSON_PATH = join(process.cwd(), "src", "data", "services-taxonomy.seed.json");

/** Load and validate taxonomy from JSON. Returns null if file missing or invalid. */
export function loadTaxonomyFromJson(): ServicesTaxonomySeed | null {
  try {
    const raw = readFileSync(TAXONOMY_JSON_PATH, "utf-8");
    const data = JSON.parse(raw) as unknown;
    return servicesTaxonomySeedSchema.parse(data);
  } catch {
    return null;
  }
}

/** Map JSON intake type to DB IntakeQuestion.type (existing schema). */
export function intakeTypeToDb(type: IntakeQuestionSeed["type"]): string {
  switch (type) {
    case "text":
      return "text";
    case "textarea":
      return "textarea";
    case "select":
      return "select";
    case "multi_select":
      return "multiselect";
    case "number":
      return "number";
    case "date":
      return "text";
    case "time_window":
      return "schedule";
    case "phone":
      return "phone";
    case "email":
      return "email";
    case "address":
      return "address";
    case "yes_no":
      return "select";
    case "file_upload":
    case "photo_upload":
      return "photo";
    default:
      return "text";
  }
}
