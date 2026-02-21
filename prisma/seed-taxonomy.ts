/**
 * Extended taxonomy for seed: subcategories can have quoteOnly, paymentModeDefault, tags, intakeQuestions.
 */

export type IntakeQuestionSeed = {
  key: string;
  label: string;
  type: string;
  options?: string; // JSON array for select
  required?: boolean;
  sortOrder?: number;
};

export type SubcategorySeed = {
  slug: string;
  name: string;
  typicalLow: number;
  typicalHigh: number;
  quoteOnly?: boolean;
  paymentModeDefault?: "REQUEST_ONLY" | "DEPOSIT_HOLD";
  tags?: { slug: string; name: string }[];
  intakeQuestions?: IntakeQuestionSeed[];
};

export type CategorySeed = {
  slug: string;
  name: string;
  sortOrder: number;
  subcategories: SubcategorySeed[];
};

// Fencing intake (3–6 questions)
const FENCING_INTAKE: IntakeQuestionSeed[] = [
  { key: "fence_type_linear_feet", label: "Fence type + linear feet (estimate range)", type: "select", options: JSON.stringify(["Wood - under 50 ft", "Wood - 50-150 ft", "Wood - 150+ ft", "Vinyl - under 50 ft", "Vinyl - 50-150 ft", "Chain link - under 50 ft", "Chain link - 50-150 ft", "Aluminum - under 50 ft", "Aluminum - 50-150 ft"]), required: true, sortOrder: 0 },
  { key: "terrain", label: "Terrain", type: "select", options: JSON.stringify(["Flat", "Slightly sloped", "Sloped", "Obstacles (trees, etc.)"]), required: true, sortOrder: 1 },
  { key: "purpose", label: "Purpose", type: "select", options: JSON.stringify(["Privacy", "Pet containment", "Pool", "HOA requirement", "Other"]), required: true, sortOrder: 2 },
  { key: "remove_old_fence", label: "Remove old fence?", type: "select", options: JSON.stringify(["Yes", "No"]), required: true, sortOrder: 3 },
  { key: "gate_needed", label: "Gate needed?", type: "select", options: JSON.stringify(["None", "1 gate", "2+ gates"]), required: true, sortOrder: 4 },
];

const FENCING_TAGS = [
  { slug: "privacy", name: "Privacy" },
  { slug: "pet-safe", name: "Pet-safe" },
  { slug: "hoa", name: "HOA" },
  { slug: "stain-paint", name: "Stain/paint" },
  { slug: "permit-needed", name: "Permit needed" },
];

// Deck & Patio intake
const DECK_PATIO_INTAKE: IntakeQuestionSeed[] = [
  { key: "repair_vs_new", label: "Repair vs new build", type: "select", options: JSON.stringify(["Repair", "New build", "Resurface / stain / seal only"]), required: true, sortOrder: 0 },
  { key: "approx_size", label: "Approximate size", type: "select", options: JSON.stringify(["Small (under 120 sq ft)", "Medium (120-300 sq ft)", "Large (300+ sq ft)"]), required: true, sortOrder: 1 },
  { key: "materials", label: "Materials", type: "select", options: JSON.stringify(["Wood", "Composite", "Pavers", "Stone", "Unsure"]), required: false, sortOrder: 2 },
  { key: "photos", label: "Photos (required for accurate quote)", type: "photo", required: true, sortOrder: 3 },
  { key: "permit_hoa", label: "Permit / HOA?", type: "select", options: JSON.stringify(["Unknown", "Yes", "No"]), required: false, sortOrder: 4 },
];

const DECK_PATIO_TAGS = [
  { slug: "structural", name: "Structural" },
  { slug: "resurfacing", name: "Resurfacing" },
  { slug: "rot-repair", name: "Rot repair" },
  { slug: "railings", name: "Railings" },
  { slug: "screened-in", name: "Screened-in" },
];

// Roofing intake
const ROOFING_INTAKE: IntakeQuestionSeed[] = [
  { key: "repair_vs_replacement", label: "Repair vs replacement vs inspection", type: "select", options: JSON.stringify(["Inspection", "Repair (leaks, flashing)", "Replacement", "Gutter add-on"]), required: true, sortOrder: 0 },
  { key: "leak_active", label: "Leak active?", type: "select", options: JSON.stringify(["Yes", "No"]), required: true, sortOrder: 1 },
  { key: "roof_type", label: "Roof type", type: "select", options: JSON.stringify(["Shingle", "Metal", "Flat", "Unknown"]), required: false, sortOrder: 2 },
  { key: "approx_age", label: "Approximate age of roof", type: "select", options: JSON.stringify(["0-5 years", "6-10 years", "11-20 years", "20+ years"]), required: false, sortOrder: 3 },
  { key: "photos_storm", label: "Photos required. Storm / insurance claim?", type: "select", options: JSON.stringify(["Yes - storm/insurance", "No"]), required: true, sortOrder: 4 },
];

const ROOFING_TAGS = [
  { slug: "storm-damage", name: "Storm damage" },
  { slug: "insurance", name: "Insurance" },
  { slug: "leak", name: "Leak" },
  { slug: "age-of-roof", name: "Age of roof" },
];

// Concrete & Masonry intake
const CONCRETE_MASONRY_INTAKE: IntakeQuestionSeed[] = [
  { key: "project_type_size", label: "Project type + approximate size", type: "select", options: JSON.stringify(["Driveway - small", "Driveway - full", "Sidewalk/walkway", "Patio slab", "Steps", "Retaining wall", "Brick repair/tuckpointing", "Block wall repair"]), required: true, sortOrder: 0 },
  { key: "demolition_needed", label: "Existing demolition needed?", type: "select", options: JSON.stringify(["Yes", "No"]), required: true, sortOrder: 1 },
  { key: "cracks_vs_replacement", label: "Cracks vs full replacement", type: "select", options: JSON.stringify(["Crack repair", "Full replacement", "Leveling"]), required: false, sortOrder: 2 },
  { key: "drainage_issues", label: "Drainage issues?", type: "select", options: JSON.stringify(["Yes", "No"]), required: false, sortOrder: 3 },
  { key: "photos", label: "Photos required", type: "photo", required: true, sortOrder: 4 },
];

const CONCRETE_MASONRY_TAGS = [
  { slug: "cracks", name: "Cracks" },
  { slug: "leveling", name: "Leveling" },
  { slug: "drainage", name: "Drainage" },
  { slug: "stamped", name: "Stamped" },
  { slug: "structural", name: "Structural" },
];

// Windows & Doors intake
const WINDOWS_DOORS_INTAKE: IntakeQuestionSeed[] = [
  { key: "door_vs_window_count", label: "Door vs window + how many", type: "select", options: JSON.stringify(["1 door", "2+ doors", "1 window", "2-3 windows", "4+ windows / full house"]), required: true, sortOrder: 0 },
  { key: "standard_or_custom", label: "Standard size or custom/unknown", type: "select", options: JSON.stringify(["Standard", "Custom", "Unknown"]), required: false, sortOrder: 1 },
  { key: "repair_type", label: "Repair type (if applicable)", type: "select", options: JSON.stringify(["Draft", "Broken glass", "Hinges", "Lock", "N/A - replacement"]), required: false, sortOrder: 2 },
  { key: "photos", label: "Photos required", type: "photo", required: true, sortOrder: 3 },
  { key: "timeline", label: "Desired timeline", type: "select", options: JSON.stringify(["Urgent", "Soon", "Planning"]), required: true, sortOrder: 4 },
];

const WINDOWS_DOORS_TAGS = [
  { slug: "energy-efficiency", name: "Energy efficiency" },
  { slug: "draft", name: "Draft" },
  { slug: "security", name: "Security" },
  { slug: "custom-size", name: "Custom size" },
];

// Bathroom Renovation intake (partnered)
const BATHROOM_RENO_INTAKE: IntakeQuestionSeed[] = [
  { key: "full_vs_partial", label: "Full remodel vs partial", type: "select", options: JSON.stringify(["Full remodel", "Partial (shower/tub, vanity, tile, flooring, fixtures)"]), required: true, sortOrder: 0 },
  { key: "layout_changes", label: "Layout changes?", type: "select", options: JSON.stringify(["Yes", "No"]), required: true, sortOrder: 1 },
  { key: "budget_range", label: "Budget range", type: "select", options: JSON.stringify(["Under $5k", "$5k-$15k", "$15k-$30k", "$30k+"]), required: true, sortOrder: 2 },
  { key: "photos", label: "Photos required", type: "photo", required: true, sortOrder: 3 },
  { key: "timeline_materials", label: "Timeline + materials chosen?", type: "select", options: JSON.stringify(["Urgent", "Soon", "Planning - materials chosen", "Planning - materials TBD"]), required: false, sortOrder: 4 },
];

const BATHROOM_RENO_TAGS = [
  { slug: "budget-range", name: "Budget range" },
  { slug: "layout-change", name: "Layout change" },
  { slug: "permit", name: "Permit" },
  { slug: "accessibility", name: "Accessibility" },
];

// Kitchen Renovation intake (partnered)
const KITCHEN_RENO_INTAKE: IntakeQuestionSeed[] = [
  { key: "full_vs_partial", label: "Full remodel vs partial", type: "select", options: JSON.stringify(["Full remodel", "Partial (cabinets, counters, backsplash, flooring, appliances)"]), required: true, sortOrder: 0 },
  { key: "cabinets_counters", label: "Cabinets (reface/replace) + counters (yes/no)", type: "select", options: JSON.stringify(["Reface + new counters", "Replace + new counters", "Counters only", "Other"]), required: false, sortOrder: 1 },
  { key: "layout_changes", label: "Layout changes?", type: "select", options: JSON.stringify(["Yes", "No"]), required: true, sortOrder: 2 },
  { key: "budget_range", label: "Budget range", type: "select", options: JSON.stringify(["Under $10k", "$10k-$25k", "$25k-$50k", "$50k+"]), required: true, sortOrder: 3 },
  { key: "photos", label: "Photos required", type: "photo", required: true, sortOrder: 4 },
];

const KITCHEN_RENO_TAGS = [
  { slug: "layout-change", name: "Layout change" },
  { slug: "cabinets", name: "Cabinets" },
  { slug: "countertops", name: "Countertops" },
  { slug: "permit", name: "Permit" },
];

// Tree Services intake (partnered)
const TREE_SERVICES_INTAKE: IntakeQuestionSeed[] = [
  { key: "service_type", label: "Trim vs remove vs storm cleanup", type: "select", options: JSON.stringify(["Trim/prune", "Removal", "Emergency storm cleanup", "Stump grinding", "Tree health inspection", "Debris haul-away"]), required: true, sortOrder: 0 },
  { key: "tree_size", label: "Tree size", type: "select", options: JSON.stringify(["Small", "Medium", "Large", "Very large"]), required: true, sortOrder: 1 },
  { key: "hazards", label: "Hazards (near house, power lines, fence)", type: "select", options: JSON.stringify(["Near house", "Near power lines", "Near fence", "None", "Multiple"]), required: false, sortOrder: 2 },
  { key: "access", label: "Access", type: "select", options: JSON.stringify(["Easy", "Tight", "Backyard only"]), required: true, sortOrder: 3 },
  { key: "photos_urgency", label: "Photos required + urgency", type: "select", options: JSON.stringify(["Urgent", "Soon", "Planning"]), required: true, sortOrder: 4 },
];

const TREE_SERVICES_TAGS = [
  { slug: "crane", name: "Crane" },
  { slug: "near-power-lines", name: "Near power lines" },
  { slug: "emergency", name: "Emergency" },
  { slug: "permit", name: "Permit" },
  { slug: "access-constraints", name: "Access constraints" },
];

// Default intake for simple subs (scope + size)
const DEFAULT_INTAKE: IntakeQuestionSeed[] = [
  { key: "scope", label: "Brief description of the job", type: "text", required: true, sortOrder: 0 },
  { key: "size", label: "Size / square footage (if relevant)", type: "text", required: false, sortOrder: 1 },
];

/** All categories with full taxonomy. Order matches sortOrder. */
export const TAXONOMY_SEED: CategorySeed[] = [
  { slug: "cleaning", name: "Cleaning & Air Quality", sortOrder: 0, subcategories: [
    { slug: "house-cleaning", name: "House Cleaning", typicalLow: 12000, typicalHigh: 25000 },
    { slug: "pressure-washing", name: "Pressure Washing", typicalLow: 25000, typicalHigh: 50000 },
    { slug: "window-cleaning", name: "Window Cleaning", typicalLow: 15000, typicalHigh: 40000 },
  ]},
  { slug: "pest-control", name: "Pest Control", sortOrder: 1, subcategories: [
    { slug: "general-pest", name: "General Pest", typicalLow: 10000, typicalHigh: 20000 },
    { slug: "termite", name: "Termite", typicalLow: 20000, typicalHigh: 80000 },
  ]},
  { slug: "lawn-outdoor", name: "Lawn & Outdoor", sortOrder: 2, subcategories: [
    { slug: "lawn-mowing", name: "Lawn Mowing", typicalLow: 3500, typicalHigh: 6000 },
    { slug: "leaf-cleanup", name: "Leaf Cleanup", typicalLow: 15000, typicalHigh: 35000 },
    { slug: "tree-services", name: "Tree Services (all sizes)", typicalLow: 15000, typicalHigh: 150000, quoteOnly: true, paymentModeDefault: "REQUEST_ONLY", tags: TREE_SERVICES_TAGS, intakeQuestions: TREE_SERVICES_INTAKE },
  ]},
  { slug: "outdoor-structures", name: "Outdoor Structures & Exteriors", sortOrder: 3, subcategories: [
    { slug: "new-fence-install", name: "New fence install (wood/vinyl/chain link/aluminum)", typicalLow: 150000, typicalHigh: 500000, tags: FENCING_TAGS, intakeQuestions: FENCING_INTAKE },
    { slug: "fence-repair", name: "Fence repair", typicalLow: 7500, typicalHigh: 50000, tags: FENCING_TAGS, intakeQuestions: FENCING_INTAKE },
    { slug: "gate-install-repair", name: "Gate install/repair", typicalLow: 15000, typicalHigh: 75000, tags: FENCING_TAGS, intakeQuestions: FENCING_INTAKE },
    { slug: "deck-repair", name: "Deck repair", typicalLow: 25000, typicalHigh: 100000, tags: DECK_PATIO_TAGS, intakeQuestions: DECK_PATIO_INTAKE },
    { slug: "new-deck-build", name: "New deck build", typicalLow: 80000, typicalHigh: 300000, quoteOnly: true, paymentModeDefault: "DEPOSIT_HOLD", tags: DECK_PATIO_TAGS, intakeQuestions: DECK_PATIO_INTAKE },
    { slug: "patio-pavers-stone", name: "Patio pavers/stone", typicalLow: 50000, typicalHigh: 200000, quoteOnly: true, paymentModeDefault: "DEPOSIT_HOLD", tags: DECK_PATIO_TAGS, intakeQuestions: DECK_PATIO_INTAKE },
    { slug: "pergola-cover", name: "Pergola/cover", typicalLow: 40000, typicalHigh: 150000, quoteOnly: true, paymentModeDefault: "REQUEST_ONLY", tags: DECK_PATIO_TAGS, intakeQuestions: DECK_PATIO_INTAKE },
    { slug: "deck-stain-paint-seal", name: "Stain/paint/seal", typicalLow: 15000, typicalHigh: 60000, tags: DECK_PATIO_TAGS, intakeQuestions: DECK_PATIO_INTAKE },
    { slug: "roof-inspection", name: "Roof inspection", typicalLow: 15000, typicalHigh: 40000, quoteOnly: true, tags: ROOFING_TAGS, intakeQuestions: ROOFING_INTAKE },
    { slug: "roof-repair", name: "Roof repair (leaks, flashing)", typicalLow: 20000, typicalHigh: 80000, quoteOnly: true, paymentModeDefault: "DEPOSIT_HOLD", tags: ROOFING_TAGS, intakeQuestions: ROOFING_INTAKE },
    { slug: "roof-replacement", name: "Roof replacement", typicalLow: 500000, typicalHigh: 1500000, quoteOnly: true, paymentModeDefault: "REQUEST_ONLY", tags: ROOFING_TAGS, intakeQuestions: ROOFING_INTAKE },
    { slug: "gutter-addon", name: "Gutter add-on (cleaning/guards)", typicalLow: 15000, typicalHigh: 80000, tags: ROOFING_TAGS, intakeQuestions: ROOFING_INTAKE },
    { slug: "driveway-repair-replace", name: "Driveway repair/replace", typicalLow: 100000, typicalHigh: 400000, tags: CONCRETE_MASONRY_TAGS, intakeQuestions: CONCRETE_MASONRY_INTAKE },
    { slug: "sidewalk-walkway", name: "Sidewalk/walkway", typicalLow: 30000, typicalHigh: 120000, tags: CONCRETE_MASONRY_TAGS, intakeQuestions: CONCRETE_MASONRY_INTAKE },
    { slug: "patio-slab", name: "Patio slab", typicalLow: 40000, typicalHigh: 150000, tags: CONCRETE_MASONRY_TAGS, intakeQuestions: CONCRETE_MASONRY_INTAKE },
    { slug: "steps", name: "Steps", typicalLow: 25000, typicalHigh: 100000, tags: CONCRETE_MASONRY_TAGS, intakeQuestions: CONCRETE_MASONRY_INTAKE },
    { slug: "retaining-wall", name: "Retaining wall", typicalLow: 80000, typicalHigh: 300000, quoteOnly: true, paymentModeDefault: "REQUEST_ONLY", tags: CONCRETE_MASONRY_TAGS, intakeQuestions: CONCRETE_MASONRY_INTAKE },
    { slug: "brick-repair-tuckpointing", name: "Brick repair/tuckpointing", typicalLow: 20000, typicalHigh: 100000, tags: CONCRETE_MASONRY_TAGS, intakeQuestions: CONCRETE_MASONRY_INTAKE },
    { slug: "block-wall-repair", name: "Block wall repair", typicalLow: 25000, typicalHigh: 120000, tags: CONCRETE_MASONRY_TAGS, intakeQuestions: CONCRETE_MASONRY_INTAKE },
    { slug: "exterior-door-replace", name: "Exterior door replace", typicalLow: 40000, typicalHigh: 150000, tags: WINDOWS_DOORS_TAGS, intakeQuestions: WINDOWS_DOORS_INTAKE },
    { slug: "interior-door-replace", name: "Interior door replace", typicalLow: 15000, typicalHigh: 60000, tags: WINDOWS_DOORS_TAGS, intakeQuestions: WINDOWS_DOORS_INTAKE },
    { slug: "sliding-door-repair", name: "Sliding door repair/replace", typicalLow: 25000, typicalHigh: 100000, tags: WINDOWS_DOORS_TAGS, intakeQuestions: WINDOWS_DOORS_INTAKE },
    { slug: "window-repair", name: "Window repair", typicalLow: 10000, typicalHigh: 50000, tags: WINDOWS_DOORS_TAGS, intakeQuestions: WINDOWS_DOORS_INTAKE },
    { slug: "window-replacement", name: "Window replacement", typicalLow: 80000, typicalHigh: 400000, quoteOnly: true, paymentModeDefault: "REQUEST_ONLY", tags: WINDOWS_DOORS_TAGS, intakeQuestions: WINDOWS_DOORS_INTAKE },
    { slug: "weatherstripping", name: "Weatherstripping/insulation", typicalLow: 5000, typicalHigh: 25000, tags: WINDOWS_DOORS_TAGS, intakeQuestions: WINDOWS_DOORS_INTAKE },
  ]},
  { slug: "renovation", name: "Renovation (Partnered)", sortOrder: 4, subcategories: [
    { slug: "bathroom-renovation", name: "Bathroom Renovation", typicalLow: 100000, typicalHigh: 500000, quoteOnly: true, paymentModeDefault: "REQUEST_ONLY", tags: BATHROOM_RENO_TAGS, intakeQuestions: BATHROOM_RENO_INTAKE },
    { slug: "kitchen-renovation", name: "Kitchen Renovation", typicalLow: 150000, typicalHigh: 800000, quoteOnly: true, paymentModeDefault: "REQUEST_ONLY", tags: KITCHEN_RENO_TAGS, intakeQuestions: KITCHEN_RENO_INTAKE },
  ]},
  { slug: "handyman", name: "Handyman", sortOrder: 5, subcategories: [
    { slug: "tv-mounting", name: "TV Mounting", typicalLow: 7500, typicalHigh: 15000 },
    { slug: "drywall-patch", name: "Drywall Patch/Paint", typicalLow: 15000, typicalHigh: 40000 },
    { slug: "faucet-swap", name: "Faucet swap", typicalLow: 15000, typicalHigh: 35000 },
  ]},
  { slug: "plumbing", name: "Plumbing", sortOrder: 6, subcategories: [
    { slug: "leak-repair", name: "Leak repair", typicalLow: 15000, typicalHigh: 50000 },
    { slug: "drain-snaking", name: "Drain snaking", typicalLow: 15000, typicalHigh: 30000 },
  ]},
  { slug: "electrical", name: "Electrical", sortOrder: 7, subcategories: [
    { slug: "outlet-switch", name: "Outlet/switch", typicalLow: 7500, typicalHigh: 20000 },
    { slug: "light-fixture", name: "Light fixture", typicalLow: 10000, typicalHigh: 25000 },
  ]},
  { slug: "hvac", name: "HVAC", sortOrder: 8, subcategories: [
    { slug: "tune-up", name: "Tune-up", typicalLow: 8000, typicalHigh: 15000 },
    { slug: "ac-repair", name: "AC repair", typicalLow: 10000, typicalHigh: 50000 },
  ]},
  { slug: "painting", name: "Painting", sortOrder: 9, subcategories: [
    { slug: "interior", name: "Interior", typicalLow: 50000, typicalHigh: 150000 },
    { slug: "exterior", name: "Exterior", typicalLow: 100000, typicalHigh: 300000 },
  ]},
  { slug: "junk-removal", name: "Junk Removal", sortOrder: 10, subcategories: [
    { slug: "junk-removal", name: "Junk removal", typicalLow: 15000, typicalHigh: 40000 },
  ]},
  { slug: "locks-security", name: "Locks & Security", sortOrder: 11, subcategories: [
    { slug: "rekey-replace", name: "Rekey/replace", typicalLow: 7500, typicalHigh: 20000 },
  ]},
];
