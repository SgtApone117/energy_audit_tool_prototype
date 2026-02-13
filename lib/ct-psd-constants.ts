// Connecticut PSD 2026 Calculation Constants
import type { PrimaryUseType } from "./audit-types";

// === Type Definitions ===
export interface PsdOperationalDefaults {
  annualOperatingHours: number;
  summerCoincidenceFactor: number; // percentage 0-100
  winterCoincidenceFactor: number; // percentage 0-100
}

export interface PsdBuildingDefaults {
  operational: PsdOperationalDefaults;
  // Future: lighting, hvac, envelope baselines
}

// === PSD 2026 Calculation Constants (Connecticut 2026 PSD standards) ===
// Facility types with official Annual Operating Hours (H): Small Office, Large Office, Retail, Grocery, Restaurant.
// Other types use placeholder H; CF where specified below.
export const CT_PSD_2026_DEFAULTS: Record<PrimaryUseType, PsdBuildingDefaults> = {
  // Types with official H and CF
  small_office: {
    operational: { annualOperatingHours: 3595, summerCoincidenceFactor: 76.8, winterCoincidenceFactor: 44.1 },
  },
  large_office: {
    operational: { annualOperatingHours: 4746, summerCoincidenceFactor: 70.2, winterCoincidenceFactor: 53.9 },
  },
  retail: {
    operational: { annualOperatingHours: 4286, summerCoincidenceFactor: 98.4, winterCoincidenceFactor: 85.6 },
  },
  grocery: {
    operational: { annualOperatingHours: 8336, summerCoincidenceFactor: 90.4, winterCoincidenceFactor: 85.6 },
  },
  restaurant: {
    operational: { annualOperatingHours: 6423, summerCoincidenceFactor: 77.5, winterCoincidenceFactor: 77.0 },
  },
  warehouse: {
    operational: { annualOperatingHours: 3500, summerCoincidenceFactor: 89.3, winterCoincidenceFactor: 72.4 },
  },
  industrial: {
    operational: { annualOperatingHours: 6000, summerCoincidenceFactor: 83.0, winterCoincidenceFactor: 66.5 },
  },
  manufacturing: {
    operational: { annualOperatingHours: 6000, summerCoincidenceFactor: 83.0, winterCoincidenceFactor: 66.5 },
  },
  medical_hospital: {
    operational: { annualOperatingHours: 8760, summerCoincidenceFactor: 82.5, winterCoincidenceFactor: 69.6 },
  },
  // Placeholder values (no official PSD H/CF in 2026 list)
  automotive: { operational: { annualOperatingHours: 2600, summerCoincidenceFactor: 80.0, winterCoincidenceFactor: 60.0 } },
  hotel_motel: { operational: { annualOperatingHours: 8760, summerCoincidenceFactor: 65.0, winterCoincidenceFactor: 70.0 } },
  multifamily: { operational: { annualOperatingHours: 8760, summerCoincidenceFactor: 50.0, winterCoincidenceFactor: 55.0 } },
  other: { operational: { annualOperatingHours: 4000, summerCoincidenceFactor: 70.0, winterCoincidenceFactor: 65.0 } },
  religious_convention: { operational: { annualOperatingHours: 1560, summerCoincidenceFactor: 60.0, winterCoincidenceFactor: 50.0 } },
  school: { operational: { annualOperatingHours: 2400, summerCoincidenceFactor: 70.0, winterCoincidenceFactor: 65.0 } },
  university_college: { operational: { annualOperatingHours: 4000, summerCoincidenceFactor: 70.0, winterCoincidenceFactor: 65.0 } },
};

// === Helper Functions ===
export function getPsdOperationalDefaults(useType: PrimaryUseType | null): PsdOperationalDefaults | null {
  if (!useType) return null;
  return CT_PSD_2026_DEFAULTS[useType]?.operational ?? null;
}

export function getAnnualOperatingHours(useType: PrimaryUseType | null): number | null {
  return getPsdOperationalDefaults(useType)?.annualOperatingHours ?? null;
}

export function getCoincidenceFactors(useType: PrimaryUseType | null): { summer: number | null; winter: number | null } {
  const defaults = getPsdOperationalDefaults(useType);
  return {
    summer: defaults?.summerCoincidenceFactor ?? null,
    winter: defaults?.winterCoincidenceFactor ?? null,
  };
}

// === UI Options ===
export interface UseTypeOption {
  value: PrimaryUseType;
  label: string;
}

// Connecticut 2026 PSD facility type options (exact enum order)
export const PRIMARY_USE_TYPE_OPTIONS: UseTypeOption[] = [
  { value: "automotive", label: "Automotive" },
  { value: "grocery", label: "Grocery" },
  { value: "hotel_motel", label: "Hotel/Motel" },
  { value: "industrial", label: "Industrial" },
  { value: "large_office", label: "Large Office" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "medical_hospital", label: "Medical (Hospital)" },
  { value: "multifamily", label: "Multifamily" },
  { value: "other", label: "Other" },
  { value: "religious_convention", label: "Religious/Convention" },
  { value: "restaurant", label: "Restaurant" },
  { value: "retail", label: "Retail" },
  { value: "school", label: "School" },
  { value: "small_office", label: "Small Office" },
  { value: "university_college", label: "University/College" },
  { value: "warehouse", label: "Warehouse" },
];
