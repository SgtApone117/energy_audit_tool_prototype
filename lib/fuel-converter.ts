/**
 * Fuel conversion and building EUI – CT PSD 2026.
 * Converts usage in native units to kBtu; computes EUI from last 12 months.
 */

import type { UtilityBillFuelType, UtilityBillRecord, PrimaryUseType } from "./audit-types";

// Connecticut PSD 2026 conversion constants (usage → kBtu)
const CT_PSD_2026 = {
  electric: 3.412,      // kWh → kBtu
  natural_gas: 102.9,  // CCF → kBtu
  no_2_oil: 138.69,     // Gal → kBtu
  propane: 91.33,      // Gal → kBtu
} as const;

export class FuelConverter {
  static factor(fuelType: UtilityBillFuelType): number {
    return CT_PSD_2026[fuelType];
  }

  static usageToKbtu(fuelType: UtilityBillFuelType, usage: number): number {
    return usage * CT_PSD_2026[fuelType];
  }
}

export const FUEL_CONVERSION_FACTORS = CT_PSD_2026;

/**
 * Utility: convert usage to kBtu using CT PSD 2026 constants.
 * - Electric: usage * 3.412
 * - Natural Gas (CCF): usage * 102.9
 * - No. 2 Oil (Gal): usage * 138.69
 * - Propane (Gal): usage * 91.33
 */
export function usageToKbtu(fuelType: UtilityBillFuelType, usage: number): number {
  return FuelConverter.usageToKbtu(fuelType, usage);
}

// --- Last-12-months filter ---

function isInLast12Months(monthEndIso: string, referenceDate: Date): boolean {
  const end = new Date(monthEndIso);
  if (Number.isNaN(end.getTime())) return false;
  const cutoff = new Date(referenceDate);
  cutoff.setMonth(cutoff.getMonth() - 12);
  return end >= cutoff && end <= referenceDate;
}

// --- Building EUI (last 12 months, total_square_footage from Metadata) ---

export interface BuildingEUIResult {
  totalKbtu: number;
  eui: number | null;
}

/**
 * Sums kBtu for the last 12 months of utility records and returns EUI.
 * total_square_footage should come from the Metadata module (e.g. dimensions.totalGrossSqFt).
 * EUI = Total kBtu / total_square_footage; null if sqft missing or zero.
 */
export function calculate_building_eui(
  records: UtilityBillRecord[],
  totalSquareFootage: number | null,
  referenceDate: Date = new Date()
): BuildingEUIResult {
  const last12 = records.filter((r) => isInLast12Months(r.month_end, referenceDate));
  let totalKbtu = 0;
  for (const r of last12) {
    if (r.usage != null && r.usage > 0) {
      totalKbtu += usageToKbtu(r.fuel_type, r.usage);
    }
  }
  totalKbtu = Math.round(totalKbtu);

  const eui =
    totalSquareFootage != null && totalSquareFootage > 0
      ? Math.round((totalKbtu / totalSquareFootage) * 10) / 10
      : null;

  return { totalKbtu, eui };
}

/** Kept for compatibility; prefers calculate_building_eui for last-12-months behavior. */
export interface AnnualEUIResult {
  totalKbtu: number;
  eui: number | null;
}

export function calculate_annual_eui(
  records: UtilityBillRecord[],
  totalSquareFootage: number | null
): AnnualEUIResult {
  return calculate_building_eui(records, totalSquareFootage);
}

// --- EUI validation: Data Entry Error when outside normal range for primary_use_type ---

/** Max reasonable EUI (kBTU/ft²/yr) by primary use type; above this suggests data entry error. */
const MAX_EUI_BY_USE_TYPE: Record<PrimaryUseType, number> = {
  small_office: 350,
  large_office: 350,
  retail: 300,
  grocery: 450,
  restaurant: 800,
  warehouse: 200,
  industrial: 400,
  manufacturing: 450,
  medical_hospital: 600,
  automotive: 350,
  hotel_motel: 400,
  multifamily: 250,
  other: 500,
  religious_convention: 350,
  school: 250,
  university_college: 350,
};

/**
 * If EUI is outside normal range for the building's primary_use_type, returns a warning message.
 * E.g. EUI > 500 (or type-specific max) flags "Data Entry Error".
 */
export function getEUIDataEntryWarning(
  eui: number | null,
  primaryUseType: PrimaryUseType | null
): string | null {
  if (eui == null || eui <= 0) return null;
  const max = primaryUseType ? MAX_EUI_BY_USE_TYPE[primaryUseType] : 500;
  if (eui > max) {
    return `Data Entry Error: EUI (${eui}) is unusually high for this building type. Please verify usage and square footage.`;
  }
  return null;
}
