/**
 * Building Envelope Calculation Engine
 * Connecticut 2026 standards: HDD, N_corr, insulation and infiltration savings.
 */

import type { BuildingEnvelope as BuildingEnvelopeType } from "./audit-types";

// === Connecticut 2026 Constants ===
export const BUILDING_ENVELOPE_CONSTANTS = {
  /** Heating Degree Days (Connecticut 2026) */
  HDD: 5885,
  /** Infiltration factor N_corr (Connecticut 2026) */
  N_CORR: 14.8,
  /** Fuel to kBTU conversion factors (CT 2026) */
  FUEL_TO_KBTU: {
    electric: 3.412,
    gas: 102.9,
    oil: 138.69,
  } as const,
} as const;

const { HDD, N_CORR } = BUILDING_ENVELOPE_CONSTANTS;

/** Default R-value for uninsulated wall when r_old is 0 (standard uninsulated wall). */
export const DEFAULT_UNINSULATED_WALL_R = 3.5;

/**
 * Insulation savings (heating load reduction) in kBTU/yr.
 * Formula: area * (1/r_old - 1/r_new) * HDD * 24
 * If r_old is 0 or not provided, defaults to 3.5 (standard uninsulated wall).
 */
export function calculateInsulationSavings(
  area: number,
  r_old: number,
  r_new: number
): number {
  if (area <= 0 || r_new <= 0) return 0;
  const rOld = r_old === 0 ? DEFAULT_UNINSULATED_WALL_R : r_old;
  const uOld = 1 / rOld;
  const uNew = 1 / r_new;
  return area * (uOld - uNew) * HDD * 24;
}

/**
 * Air sealing (infiltration) savings in kBTU/yr.
 * Formula: 1.08 * (cfm50_old - cfm50_target) * HDD * 24 / N_corr
 */
export function calculateInfiltrationSavings(
  cfm50_old: number,
  cfm50_target: number
): number {
  const delta = cfm50_old - cfm50_target;
  if (delta <= 0) return 0;
  return (1.08 * delta * HDD * 24) / N_CORR;
}

/**
 * Total envelope savings from a list of insulation improvements and optional infiltration.
 */
export interface InsulationItem {
  area: number;
  r_old: number;
  r_new: number;
}

export interface InfiltrationItem {
  cfm50_old: number;
  cfm50_target: number;
}

export function getTotalEnvelopeSavingsKBTU(
  insulationItems: InsulationItem[],
  infiltration: InfiltrationItem | null
): number {
  let total = 0;
  for (const item of insulationItems) {
    total += calculateInsulationSavings(item.area, item.r_old, item.r_new);
  }
  if (infiltration && infiltration.cfm50_old > infiltration.cfm50_target) {
    total += calculateInfiltrationSavings(
      infiltration.cfm50_old,
      infiltration.cfm50_target
    );
  }
  return Math.round(total);
}

/**
 * New predicted kBTU and EUI after subtracting envelope savings from annual baseline.
 * newPredictedKBTU = annualBaselineKBTU - savedKBTU (floored at 0).
 * newPredictedEUI = newPredictedKBTU / totalSqFt, or null if sqft missing/zero.
 */
export function getPredictedEUI(
  annualBaselineKBTU: number,
  savedKBTU: number,
  totalSqFt: number | null
): { newPredictedKBTU: number; newPredictedEUI: number | null } {
  const newPredictedKBTU = Math.max(0, Math.round(annualBaselineKBTU - savedKBTU));
  const newPredictedEUI =
    totalSqFt != null && totalSqFt > 0
      ? Math.round((newPredictedKBTU / totalSqFt) * 10) / 10
      : null;
  return { newPredictedKBTU, newPredictedEUI };
}

// === Integration with Audit Data ===

/**
 * Computes total envelope savings (kBTU/yr) from audit building envelope and dimensions.
 * Uses wall/roof areas and R-values (current + target) and blower door current + target.
 * Missing areas or targets yield no savings for that assembly.
 */
export function getTotalEnvelopeSavingsFromAudit(
  buildingEnvelope: BuildingEnvelopeType
): number {
  const insulationItems: InsulationItem[] = [];
  const { wallsAndRoof, infiltration } = buildingEnvelope;

  const wallArea = wallsAndRoof.estimatedWallAreaSqFt ?? 0;
  const wallRNew = wallsAndRoof.targetWallRValue ?? 0;
  const wallROld = wallsAndRoof.wallRValue ?? 0;
  if (wallArea > 0 && wallRNew > 0) {
    insulationItems.push({
      area: wallArea,
      r_old: wallROld,
      r_new: wallRNew,
    });
  }

  const roofArea = wallsAndRoof.estimatedRoofAreaSqFt ?? 0;
  const roofRNew = wallsAndRoof.targetRoofRValue ?? 0;
  const roofROld = wallsAndRoof.roofRValue ?? 0;
  if (roofArea > 0 && roofRNew > 0) {
    insulationItems.push({
      area: roofArea,
      r_old: roofROld,
      r_new: roofRNew,
    });
  }

  const cfm50Old = infiltration.blowerDoorTestResult ?? 0;
  const cfm50Target = infiltration.targetBlowerDoorCfm50 ?? 0;
  const infiltrationItem: InfiltrationItem | null =
    cfm50Old > 0 && cfm50Target >= 0 && cfm50Old > cfm50Target
      ? { cfm50_old: cfm50Old, cfm50_target: cfm50Target }
      : null;

  return getTotalEnvelopeSavingsKBTU(insulationItems, infiltrationItem);
}
