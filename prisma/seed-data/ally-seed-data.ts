/**
 * Ally seed data — full services taxonomy (version 2026-02-22).
 * Consumed by prisma/seed.ts. Autosuggest and all pages use getCategoriesWithSubcategories().
 */

import type { AllySeed, SubcategorySeed } from "./taxonomy";

const defaultPayment = {
  mode: "REQUEST_ONLY" as const,
  depositRules: { enabled: false },
  escrowRules: { enabled: false, milestoneStyle: "NONE" as const },
};

const defaultTypical = [
  { marketKey: "atl_metro", currency: "USD" as const, typicalLowCents: 5000, typicalHighCents: 75000, unitLabel: "varies" },
];

const minimalWizardSteps: SubcategorySeed["wizard"]["steps"] = [
  {
    key: "start",
    title: "Start",
    sortOrder: 10,
    fields: [
      { key: "zip", label: "ZIP Code", type: "ZIP", required: true, sortOrder: 10 },
      { key: "schedule_window", label: "Preferred time window", type: "SCHEDULE_WINDOW", required: true, sortOrder: 20 },
    ],
  },
  {
    key: "contact",
    title: "Contact",
    sortOrder: 20,
    fields: [
      { key: "address", label: "Service address", type: "ADDRESS", required: true, sortOrder: 10 },
      { key: "full_name", label: "Full name", type: "TEXT", required: true, sortOrder: 20 },
      { key: "phone", label: "Mobile phone", type: "PHONE", required: true, sortOrder: 30 },
      { key: "email", label: "Email", type: "EMAIL", required: true, sortOrder: 40 },
      { key: "notes", label: "Anything else we should know?", type: "TEXTAREA", required: false, sortOrder: 50 },
    ],
  },
];

function minimalSub(
  key: string,
  name: string,
  tags: string[],
  sortOrder: number,
  partnered = false
): SubcategorySeed {
  return {
    key,
    name,
    tags,
    sortOrder,
    partnered,
    requirePhotoUpload: false,
    allowOffPlatformIdentity: false,
    paymentPolicy: defaultPayment,
    typicalPriceByMarket: defaultTypical,
    wizard: { steps: minimalWizardSteps },
  };
}

export const ALLY_SEED: AllySeed = {
  version: "2026-02-22",
  markets: [
    {
      key: "atl_metro",
      name: "Metro Atlanta",
      country: "US",
      state: "GA",
      primaryCity: "Atlanta",
      center: { lat: 33.749, lng: -84.388 },
      radiusMilesDefault: 25,
      isActive: true,
    },
  ],
  categories: [
    // sortOrder 10 — first in popular 4
    {
      key: "cleaning_air_quality",
      name: "Cleaning & Air Quality",
      description: "Home cleaning, surfaces, vents, and indoor air quality services.",
      icon: "sparkles",
      sortOrder: 10,
      subcategories: [
        minimalSub("house_maid_cleaning", "House / Maid Cleaning", ["recurring", "deep-clean", "move-out"], 10),
        minimalSub("carpet_cleaning", "Carpet Cleaning", ["carpet", "steam", "stain"], 20),
        minimalSub("upholstery_fabric_cleaning", "Upholstery / Fabric Cleaning", ["fabric", "upholstery"], 30),
        minimalSub("tile_grout_cleaning", "Tile & Grout Cleaning", ["tile", "grout"], 40),
        minimalSub("window_cleaning", "Window Cleaning", ["windows", "interior", "exterior"], 50),
        minimalSub("pressure_washing", "Pressure Washing", ["exterior", "driveway", "siding"], 60),
        minimalSub("dryer_vent_cleaning", "Dryer Vent Cleaning", ["dryer", "vent", "lint"], 70),
        minimalSub("air_duct_cleaning", "Air Duct Cleaning", ["ducts", "hvac", "allergies"], 80),
        minimalSub("chimney_cleaning_inspection", "Chimney Cleaning / Inspection", ["chimney", "inspection"], 90),
        minimalSub("mold_inspection", "Mold Inspection (non-remediation)", ["mold", "inspection"], 100),
        minimalSub("air_quality_testing", "Air Quality Testing", ["air-quality", "testing"], 110),
      ],
    },
    // sortOrder 12 — second in popular 4 (HVAC)
    {
      key: "hvac",
      name: "HVAC",
      description: "HVAC tune-up, repair, and replacement.",
      icon: "thermometer",
      sortOrder: 12,
      subcategories: [
        minimalSub("hvac_tuneup_maintenance", "HVAC Tune-Up / Maintenance", ["maintenance", "tune-up"], 10),
        minimalSub("ac_repair", "AC Repair (service call)", ["ac", "repair", "cooling"], 20),
        minimalSub("furnace_repair", "Furnace Repair (service call)", ["furnace", "heating", "repair"], 30),
        minimalSub("thermostat_install", "Thermostat Install", ["thermostat", "smart"], 40),
        minimalSub("hvac_replacement", "HVAC Replacement (quote-only / partner)", ["replacement", "quote"], 50, true),
      ],
    },
    // sortOrder 14 — third in popular 4
    {
      key: "lawn_outdoor",
      name: "Lawn & Outdoor",
      description: "Lawn care, landscaping, and outdoor maintenance.",
      icon: "leaf",
      sortOrder: 14,
      subcategories: [
        minimalSub("lawn_care_mowing", "Lawn Care / Lawn Mowing (recurring)", ["recurring", "mowing", "edging"], 10),
        minimalSub("landscaping_light", "Landscaping (light/maintenance)", ["landscaping", "maintenance"], 20),
        minimalSub("leaf_cleanup", "Leaf Cleanup", ["leaves", "fall"], 30),
        minimalSub("mulch_refresh", "Mulch Refresh", ["mulch", "beds"], 40),
        minimalSub("bush_hedge_trimming", "Bush / Hedge Trimming", ["hedge", "trimming"], 50),
        minimalSub("yard_cleanup_haulaway", "Yard Cleanup / Haul-away", ["cleanup", "haul-away"], 60),
        minimalSub("aeration_overseeding", "Aeration & Overseeding", ["aeration", "overseeding"], 70),
        minimalSub("sod_installation", "Sod Installation", ["sod", "installation"], 80),
        minimalSub("sprinkler_repair", "Sprinkler System Repair (basic)", ["sprinkler", "irrigation"], 90),
        minimalSub("tree_trimming_small", "Tree Trimming (small/medium)", ["tree", "trimming"], 100),
      ],
    },
    // sortOrder 16 — fourth in popular 4
    {
      key: "handyman_light_carpentry",
      name: "Handyman & Light Carpentry",
      description: "General repairs, carpentry, drywall, doors and windows.",
      icon: "wrench",
      sortOrder: 16,
      subcategories: [
        minimalSub("handyman_general", "Handyman (general repairs / small jobs)", ["handyman", "repairs"], 10),
        minimalSub("carpentry_light", "Carpentry (light / trim / small builds)", ["carpentry", "trim"], 20),
        minimalSub("drywall_plaster_patch", "Drywall / Plaster Patch & Repair", ["drywall", "patch"], 30),
        minimalSub("doors_windows_repair_replace", "Doors & Windows Repair/Replace (standard)", ["doors", "windows"], 40),
        minimalSub("blinds_draperies_shades", "Blinds / Draperies / Shades Install", ["blinds", "shades"], 50),
        minimalSub("garage_door_repair", "Garage Door Repair", ["garage-door"], 60, true),
      ],
    },
    {
      key: "pest_control",
      name: "Pest Control",
      description: "General pest control, termite, rodent, mosquito, bed bug, wildlife.",
      icon: "bug",
      sortOrder: 18,
      subcategories: [
        minimalSub("general_pest_control", "General Pest Control", ["pest", "general"], 10),
        minimalSub("termite_inspection_treatment", "Termite Inspection / Treatment", ["termite"], 20),
        minimalSub("rodent_control_exclusion", "Rodent Control / Exclusion", ["rodent", "exclusion"], 30),
        minimalSub("mosquito_control", "Mosquito Control", ["mosquito"], 40),
        minimalSub("bed_bug_treatment", "Bed Bug Treatment (partnered)", ["bed-bug"], 50, true),
        minimalSub("wildlife_removal_basic", "Wildlife Removal (basic)", ["wildlife"], 60),
      ],
    },
    {
      key: "plumbing",
      name: "Plumbing",
      description: "Leaks, drains, water heater, toilet, faucet, sump pump, filtration.",
      icon: "droplets",
      sortOrder: 20,
      subcategories: [
        minimalSub("leak_detection_repair", "Leak Detection / Repair (basic)", ["leak", "repair"], 10),
        minimalSub("clogged_drain_snaking", "Clogged Drain / Snaking", ["drain", "clog"], 20),
        minimalSub("water_heater_repair_replace", "Water Heater Repair/Replace", ["water-heater"], 30),
        minimalSub("toilet_repair", "Toilet Repair", ["toilet"], 40),
        minimalSub("faucet_fixture_repair", "Faucet / Fixture Repair", ["faucet", "fixture"], 50),
        minimalSub("sump_pump_replace", "Sump Pump Replace", ["sump-pump"], 60),
        minimalSub("water_filtration_softener", "Water Filtration / Softener Install (partnered)", ["filtration", "softener"], 70, true),
      ],
    },
    {
      key: "electrical",
      name: "Electrical",
      description: "Outlet, switch, light fixture, ceiling fan, panel, detectors, EV charger.",
      icon: "zap",
      sortOrder: 22,
      subcategories: [
        minimalSub("outlet_switch_repair_replace", "Outlet / Switch Repair or Replace", ["outlet", "switch"], 10),
        minimalSub("light_fixture_install", "Light Fixture Install", ["light", "fixture"], 20),
        minimalSub("ceiling_fan_install", "Ceiling Fan Install", ["ceiling-fan"], 30),
        minimalSub("breaker_panel_diagnosis", "Breaker / Panel Diagnosis", ["panel", "breaker"], 40),
        minimalSub("smoke_co_detector_install", "Smoke / CO Detector Install", ["smoke", "co-detector"], 50),
        minimalSub("ev_charger_install", "EV Charger Install (partnered/licensed)", ["ev", "charger"], 60, true),
      ],
    },
    {
      key: "appliances",
      name: "Appliances",
      description: "Washer, dryer, refrigerator, dishwasher, oven, microwave repair.",
      icon: "refrigerator",
      sortOrder: 24,
      subcategories: [
        minimalSub("washer_dryer_repair", "Washer / Dryer Repair", ["washer", "dryer"], 10),
        minimalSub("refrigerator_repair", "Refrigerator Repair", ["refrigerator"], 20),
        minimalSub("dishwasher_repair", "Dishwasher Repair", ["dishwasher"], 30),
        minimalSub("oven_range_repair", "Oven / Range Repair", ["oven", "range"], 40),
        minimalSub("microwave_repair", "Microwave Repair", ["microwave"], 50),
      ],
    },
    {
      key: "painting",
      name: "Painting",
      description: "Interior, exterior, deck/fence staining, cabinet painting.",
      icon: "paintbrush",
      sortOrder: 26,
      subcategories: [
        minimalSub("interior_painting", "Interior Painting", ["interior", "paint"], 10),
        minimalSub("exterior_painting", "Exterior Painting", ["exterior", "paint"], 20),
        minimalSub("deck_fence_staining", "Deck / Fence Staining", ["deck", "fence", "stain"], 30),
        minimalSub("cabinet_painting", "Cabinet Painting (partnered)", ["cabinet", "paint"], 40, true),
      ],
    },
    {
      key: "flooring_surfaces",
      name: "Flooring & Surfaces",
      description: "LVP, laminate, carpet install, floor and tile repair.",
      icon: "layout-grid",
      sortOrder: 28,
      subcategories: [
        minimalSub("lvp_laminate_installation", "LVP / Laminate Installation", ["lvp", "laminate"], 10),
        minimalSub("carpet_installation", "Carpet Installation (partnered)", ["carpet", "installation"], 20, true),
        minimalSub("floor_repair_small", "Floor Repair (small areas)", ["floor", "repair"], 30),
        minimalSub("tile_repair_small", "Tile Repair (small areas)", ["tile", "repair"], 40),
      ],
    },
    {
      key: "junk_removal_moving",
      name: "Junk Removal & Moving",
      description: "Junk removal, donation pickup, moving help.",
      icon: "trash2",
      sortOrder: 30,
      subcategories: [
        minimalSub("junk_removal_haulaway", "Junk Removal / Haul-away", ["junk", "haul-away"], 10),
        minimalSub("donation_pickup_coordination", "Donation Pickup Coordination", ["donation"], 20),
        minimalSub("moving_help_load_unload", "Moving Help (load/unload)", ["moving", "labor"], 30),
        minimalSub("small_move_labor", "Small Move (labor-only)", ["moving", "small"], 40),
      ],
    },
    {
      key: "locks_security",
      name: "Locks & Security",
      description: "Locksmith, smart lock, door reinforcement.",
      icon: "key-round",
      sortOrder: 32,
      subcategories: [
        minimalSub("locksmith", "Locksmith (lockout / rekey / replace)", ["locksmith", "lockout"], 10),
        minimalSub("smart_lock_install", "Smart Lock Install", ["smart-lock"], 20),
        minimalSub("door_reinforcement_strike_plate", "Door Reinforcement / Strike Plate Upgrade", ["door", "security"], 30),
      ],
    },
  ],
};
