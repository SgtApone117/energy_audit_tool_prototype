/**
 * Completion percentage logic per audit section and overall.
 * Used by the input layer to show section progress and overall audit completion.
 */

import type { AuditData, AuditSection } from "./audit-types";
import { AUDIT_SECTIONS } from "./audit-types";

function countFilledFields(
  obj: Record<string, unknown>,
  exclude: string[] = []
): { filled: number; total: number } {
  let filled = 0;
  let total = 0;

  for (const [key, value] of Object.entries(obj)) {
    if (exclude.includes(key)) continue;

    if (Array.isArray(value)) continue;

    if (value !== null && value !== undefined && value !== "") {
      filled++;
    }
    total++;
  }

  return { filled, total };
}

function calculateBuildingMetadataCompletion(
  data: AuditData["buildingMetadata"]
): number {
  const property = countFilledFields(
    data.propertyDetails as unknown as Record<string, unknown>
  );
  const dimensions = countFilledFields(
    data.dimensions as unknown as Record<string, unknown>
  );
  const occupancy = countFilledFields(
    data.occupancyPatterns as unknown as Record<string, unknown>,
    ["schedule", "occupancyDensity"]
  );

  const scheduleHasData = data.occupancyPatterns.schedule.some(
    (day) => day.isOpen && day.openTime && day.closeTime
  );

  const filled =
    property.filled + dimensions.filled + occupancy.filled + (scheduleHasData ? 1 : 0);
  const total = property.total + dimensions.total + occupancy.total + 1;

  return total > 0 ? Math.round((filled / total) * 100) : 0;
}

function calculateUtilityBaselineCompletion(
  data: AuditData["utilityBaseline"]
): number {
  const electricityEntries = data.electricity.filter(
    (e) => e.month && e.year && (e.usage !== null || e.cost !== null)
  ).length;
  const gasEntries = data.gas.filter(
    (e) => e.month && e.year && (e.usage !== null || e.cost !== null)
  ).length;
  const waterEntries = data.water.filter(
    (e) => e.month && e.year && (e.usage !== null || e.cost !== null)
  ).length;

  const hasElectricAccount = data.electricAccount?.provider !== null;
  const hasGasAccount =
    data.gasAccount?.provider !== null ||
    (data.primaryFuelType &&
      data.primaryFuelType !== "electric" &&
      data.gasAccount?.providerOther !== "");
  const hasPrimaryFuelType = data.primaryFuelType !== null;

  let score = 0;

  score += Math.min(electricityEntries / 12, 1) * 40;
  score += hasElectricAccount ? 10 : 0;
  score += hasPrimaryFuelType ? 5 : 0;

  if (data.primaryFuelType !== "electric") {
    score += Math.min(gasEntries / 12, 1) * 20;
    score += hasGasAccount ? 5 : 0;
  } else {
    score += 25;
  }

  score += Math.min(waterEntries / 12, 1) * 15;
  score +=
    data.waterAccount?.provider !== null ||
    data.waterAccount?.accountNumber !== ""
      ? 5
      : 0;

  return Math.round(score);
}

function calculateBuildingEnvelopeCompletion(
  data: AuditData["buildingEnvelope"]
): number {
  const walls = countFilledFields(
    data.wallsAndRoof as unknown as Record<string, unknown>
  );
  const windows = countFilledFields(
    data.windowsAndDoors as unknown as Record<string, unknown>
  );
  const infiltration = countFilledFields(
    data.infiltration as unknown as Record<string, unknown>
  );

  const filled = walls.filled + windows.filled + infiltration.filled;
  const total = walls.total + windows.total + infiltration.total;

  return total > 0 ? Math.round((filled / total) * 100) : 0;
}

function calculateHVACCompletion(data: AuditData["hvacSystems"]): number {
  if (data.equipmentInventory.length === 0) return 0;

  const efficiency = countFilledFields(
    data.efficiencyRatings as unknown as Record<string, unknown>
  );
  const operational = countFilledFields(
    data.operationalSettings as unknown as Record<string, unknown>
  );
  const maintenance = countFilledFields(
    data.maintenanceCondition as unknown as Record<string, unknown>
  );

  const filled = efficiency.filled + operational.filled + maintenance.filled;
  const total = efficiency.total + operational.total + maintenance.total;

  const equipmentScore = Math.min(data.equipmentInventory.length * 10, 30);

  return total > 0 ? Math.round((filled / total) * 70 + equipmentScore) : equipmentScore;
}

function calculateLightingCompletion(data: AuditData["lightingSystems"]): number {
  if (data.zones.length === 0) return 0;

  const controls = countFilledFields(
    data.controls as unknown as Record<string, unknown>,
    ["controlTypes"]
  );
  const visual = countFilledFields(
    data.visualAssessment as unknown as Record<string, unknown>
  );

  const filled =
    controls.filled + visual.filled + (data.controls.controlTypes.length > 0 ? 1 : 0);
  const total = controls.total + visual.total + 1;

  const zoneScore = Math.min(data.zones.length * 15, 45);

  return total > 0 ? Math.round((filled / total) * 55 + zoneScore) : zoneScore;
}

function calculatePlugLoadsCompletion(data: AuditData["plugLoads"]): number {
  const office = countFilledFields(
    data.officeEquipment as unknown as Record<string, unknown>
  );
  const appliances = countFilledFields(
    data.appliances as unknown as Record<string, unknown>
  );
  const specialty = countFilledFields(
    data.specialtyEquipment as unknown as Record<string, unknown>
  );

  const filled = office.filled + appliances.filled + specialty.filled;
  const total = office.total + appliances.total + specialty.total;

  return total > 0 ? Math.round((filled / total) * 100) : 0;
}

function calculateDHWCompletion(data: AuditData["domesticHotWater"]): number {
  const heater = countFilledFields(
    data.heaterDetails as unknown as Record<string, unknown>
  );
  const setpoints = countFilledFields(
    data.setpoints as unknown as Record<string, unknown>
  );
  const distribution = countFilledFields(
    data.distribution as unknown as Record<string, unknown>
  );

  const filled = heater.filled + setpoints.filled + distribution.filled;
  const total = heater.total + setpoints.total + distribution.total;

  return total > 0 ? Math.round((filled / total) * 100) : 0;
}

function calculateControlsCompletion(
  data: AuditData["controlsAutomation"]
): number {
  const system = countFilledFields(
    data.systemType as unknown as Record<string, unknown>
  );
  const sequencing = countFilledFields(
    data.sequencing as unknown as Record<string, unknown>
  );
  const sensors = countFilledFields(
    data.sensors as unknown as Record<string, unknown>
  );

  const filled = system.filled + sequencing.filled + sensors.filled;
  const total = system.total + sequencing.total + sensors.total;

  return total > 0 ? Math.round((filled / total) * 100) : 0;
}

function calculateConcernsCompletion(data: AuditData["concerns"]): number {
  if (data.entries.length === 0) return 0;

  const filledEntries = data.entries.filter((e) => e.summary.trim() !== "").length;
  return Math.min(Math.round((filledEntries / data.entries.length) * 100), 100);
}

const SECTION_CALCULATORS: Record<
  AuditSection,
  (data: AuditData) => number
> = {
  buildingMetadata: (d) => calculateBuildingMetadataCompletion(d.buildingMetadata),
  utilityBaseline: (d) => calculateUtilityBaselineCompletion(d.utilityBaseline),
  buildingEnvelope: (d) => calculateBuildingEnvelopeCompletion(d.buildingEnvelope),
  hvacSystems: (d) => calculateHVACCompletion(d.hvacSystems),
  lightingSystems: (d) => calculateLightingCompletion(d.lightingSystems),
  plugLoads: (d) => calculatePlugLoadsCompletion(d.plugLoads),
  domesticHotWater: (d) => calculateDHWCompletion(d.domesticHotWater),
  controlsAutomation: (d) => calculateControlsCompletion(d.controlsAutomation),
  concerns: (d) => calculateConcernsCompletion(d.concerns),
};

/**
 * Get completion percentage for a single section (0–100).
 */
export function getSectionCompletion(
  section: AuditSection,
  auditData: AuditData
): number {
  return SECTION_CALCULATORS[section](auditData);
}

/**
 * Get completion percentages for all sections. Use for sidebar and section headers.
 */
export function getAllSectionCompletion(
  auditData: AuditData
): Record<AuditSection, number> {
  return {
    buildingMetadata: getSectionCompletion("buildingMetadata", auditData),
    utilityBaseline: getSectionCompletion("utilityBaseline", auditData),
    buildingEnvelope: getSectionCompletion("buildingEnvelope", auditData),
    hvacSystems: getSectionCompletion("hvacSystems", auditData),
    lightingSystems: getSectionCompletion("lightingSystems", auditData),
    plugLoads: getSectionCompletion("plugLoads", auditData),
    domesticHotWater: getSectionCompletion("domesticHotWater", auditData),
    controlsAutomation: getSectionCompletion("controlsAutomation", auditData),
    concerns: getSectionCompletion("concerns", auditData),
  };
}

/**
 * Get overall audit input completion (0–100). Weighted average of all sections.
 * Each section has equal weight (1/9).
 */
export function getOverallCompletion(auditData: AuditData): number {
  const sectionScores = getAllSectionCompletion(auditData);
  const sections = AUDIT_SECTIONS.length;
  const sum = (AUDIT_SECTIONS as { id: AuditSection }[]).reduce(
    (acc, { id }) => acc + sectionScores[id],
    0
  );
  return Math.round(sum / sections);
}
