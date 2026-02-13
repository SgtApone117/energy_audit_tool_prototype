/**
 * CT PSD Recommendation Engine – Small Business Energy Audit
 * 
 * Uses Connecticut 2026 PSD standards, target efficiencies, and rebate estimates
 * to generate Energy Conservation Measures (ECMs) from audit input data.
 * 
 * Algorithms cover: HVAC cooling/heating, building envelope (attic, wall, air sealing),
 * lighting retrofit, domestic hot water, controls upgrades, and plug load management.
 */

import type { AuditData, ECM, ECMPriority, UtilityBillRecord, EngineInputSummary } from "./audit-types";
import { generateId } from "./audit-types";
import { calculateEUI } from "./eui-calculator";
import { calculateInsulationSavings, calculateInfiltrationSavings } from "./building-envelope-calculator";
import { CONVERSION_FACTORS } from "./eui-calculator";
import { getAnnualOperatingHours } from "./ct-psd-constants";

// Re-export for convenience
export type { ECM, ECMPriority } from "./audit-types";

// === CT PSD 2026 Target Efficiencies ===
export const CT_TARGETS = {
  /** Split system AC/HP cooling (SEER2) */
  SEER2_SPLIT: 16.0,
  /** Package unit AC/HP cooling (SEER2) */
  SEER2_PACKAGE: 14.3,
  /** Heat pump heating (HSPF2) */
  HSPF2: 8.5,
  /** Gas boiler (AFUE %) */
  AFUE_BOILER: 94,
  /** Gas furnace (AFUE %) */
  AFUE_FURNACE: 95,
  /** Attic / roof insulation R-value */
  ATTIC_R_VALUE: 49,
  /** Wall insulation R-value (CT 2026 commercial) */
  WALL_R_VALUE: 21,
  /** Target blower door reduction (25% improvement) */
  AIR_SEALING_IMPROVEMENT_PCT: 25,
  /** Heat pump water heater EF target */
  HPWH_EF: 3.5,
  /** Standard tank water heater baseline EF */
  TANK_WH_BASELINE_EF: 0.62,
  /** Window U-factor target (Energy Star) */
  WINDOW_U_FACTOR: 0.27,
} as const;

// === CT Energize Rebate Estimates (2026) ===
export const CT_REBATE_ESTIMATES = {
  HEAT_PUMP_PER_TON: 1000,
  INSULATION_PER_SQFT: 1.0,
  LED_PER_FIXTURE: 5.0,
  AIR_SEALING_FLAT: 500,
  HPWH_FLAT: 750,
  SMART_THERMOSTAT: 100,
  CONTROLS_UPGRADE_FLAT: 1500,
} as const;

/** Priority rule: <2 yrs = High, 2–4 yrs = Medium, >4 yrs = Low */
export function getPriorityFromPayback(payback_yrs: number): ECMPriority {
  if (payback_yrs < 2) return "High";
  if (payback_yrs <= 4) return "Medium";
  return "Low";
}

function paybackYears(netCost: number, annualSavings: number): number {
  if (annualSavings <= 0) return Infinity;
  return netCost / annualSavings;
}

// === Utility rate helpers ===
function sumUsageAndCost(
  records: UtilityBillRecord[],
  fuelType: "electric" | "natural_gas" | "no_2_oil" | "propane"
): { usage: number; cost: number } {
  const filtered = records.filter((r) => r.fuel_type === fuelType && r.usage != null && r.cost != null);
  const usage = filtered.reduce((s, r) => s + (r.usage ?? 0), 0);
  const cost = filtered.reduce((s, r) => s + (r.cost ?? 0), 0);
  return { usage, cost };
}

function getElectricRateFromBaseline(utilityBaseline: AuditData["utilityBaseline"]): number | null {
  const { utilityBillRecords, electricity } = utilityBaseline;
  if (utilityBillRecords?.length) {
    const { usage, cost } = sumUsageAndCost(utilityBillRecords, "electric");
    if (usage > 0 && cost > 0) return cost / usage;
  }
  const withData = electricity.filter((e) => e.usage != null && e.usage > 0 && e.cost != null && e.cost > 0);
  if (withData.length === 0) return null;
  const totalUsage = withData.reduce((s, e) => s + (e.usage ?? 0), 0);
  const totalCost = withData.reduce((s, e) => s + (e.cost ?? 0), 0);
  return totalUsage > 0 ? totalCost / totalUsage : null;
}

function getGasRateFromBaseline(utilityBaseline: AuditData["utilityBaseline"]): number | null {
  const { utilityBillRecords, gas, primaryFuelType } = utilityBaseline;
  if (utilityBillRecords?.length) {
    const fuel: "natural_gas" | "no_2_oil" | "propane" =
      primaryFuelType === "oil" ? "no_2_oil" : primaryFuelType === "propane" ? "propane" : "natural_gas";
    const { usage, cost } = sumUsageAndCost(utilityBillRecords, fuel);
    if (usage > 0 && cost > 0) return cost / usage;
  }
  const withData = gas.filter((e) => e.usage != null && e.usage > 0 && e.cost != null && e.cost > 0);
  if (withData.length === 0) return null;
  const totalUsage = withData.reduce((s, e) => s + (e.usage ?? 0), 0);
  const totalCost = withData.reduce((s, e) => s + (e.cost ?? 0), 0);
  return totalUsage > 0 ? totalCost / totalUsage : null;
}

/** Gas rate in $/kBTU. 1 therm = 100 kBTU, 1 CCF ≈ 102.9 kBTU. */
function getGasRatePerKBTU(utilityBaseline: AuditData["utilityBaseline"]): number | null {
  const ratePerUnit = getGasRateFromBaseline(utilityBaseline);
  if (ratePerUnit == null) return null;
  const gasEntries = utilityBaseline.gas;
  const useTherms = gasEntries.length === 0 || gasEntries.some((e) => e.usageUnit === "therms");
  if (useTherms) return ratePerUnit / 100;
  return ratePerUnit / 102.9;
}

// === Equipment helpers ===
function hasCentralAC(auditData: AuditData): boolean {
  const { equipmentInventory, efficiencyRatings } = auditData.hvacSystems;
  const hasCoolingEquipment = equipmentInventory.some((eq) =>
    ["split_system", "heat_pump", "rtu", "chiller"].includes(eq.equipmentType ?? "")
  );
  const hasSeer = efficiencyRatings.seerRating != null && efficiencyRatings.seerRating > 0;
  return hasCoolingEquipment || hasSeer;
}

// --- Equivalent full-load hours (CT typical for small commercial) ---
const COOLING_EQUIVALENT_FULL_LOAD_HRS = 1000;
const HEATING_EQUIVALENT_FULL_LOAD_HRS = 1200;

function annualCoolingKWh(capacityTons: number, seer2: number): number {
  if (capacityTons <= 0 || seer2 <= 0) return 0;
  const coolingBtu = capacityTons * 12_000 * COOLING_EQUIVALENT_FULL_LOAD_HRS;
  return coolingBtu / (seer2 * CONVERSION_FACTORS.KWH_TO_KBTU);
}

function annualHeatingKWhHP(capacityTons: number, hspf2: number): number {
  if (capacityTons <= 0 || hspf2 <= 0) return 0;
  const heatBtu = capacityTons * 12_000 * HEATING_EQUIVALENT_FULL_LOAD_HRS;
  return (heatBtu / 1000) / (hspf2 * CONVERSION_FACTORS.KWH_TO_KBTU / 1000);
}

// === Helper: build ECM with all fields ===
function createECM(params: {
  name: string;
  category: string;
  description: string;
  annual_savings_usd: number;
  annual_savings_kwh?: number;
  annual_savings_therms?: number;
  est_cost: number;
  est_rebate: number;
  payback_yrs: number;
  ctReference: string;
}): ECM {
  const payback = params.payback_yrs === Infinity ? 999 : Math.round(params.payback_yrs * 10) / 10;
  return {
    id: generateId(),
    name: params.name,
    category: params.category,
    description: params.description,
    annual_savings_usd: Math.round(params.annual_savings_usd * 100) / 100,
    annual_savings_kwh: Math.round(params.annual_savings_kwh ?? 0),
    annual_savings_therms: Math.round((params.annual_savings_therms ?? 0) * 10) / 10,
    est_cost: Math.round(params.est_cost),
    est_rebate: Math.round(params.est_rebate),
    payback_yrs: payback,
    priority: getPriorityFromPayback(params.payback_yrs),
    ctReference: params.ctReference,
    accepted: true, // default all to accepted
  };
}

/**
 * Build an input summary snapshot (used to show what data the engine used).
 */
export function buildInputSummary(auditData: AuditData): EngineInputSummary {
  const primaryUseType = auditData.buildingMetadata.propertyDetails.primaryUseType;
  const psdHours = getAnnualOperatingHours(primaryUseType);
  const electricity = auditData.utilityBaseline.electricity;
  const gas = auditData.utilityBaseline.gas;
  const dhw = auditData.domesticHotWater;

  return {
    buildingType: primaryUseType,
    sqft: auditData.buildingMetadata.dimensions.totalGrossSqFt,
    electricMonths: electricity.filter((e) => e.usage != null && e.usage > 0).length,
    fuelMonths: gas.filter((e) => e.usage != null && e.usage > 0).length,
    hvacEquipmentCount: auditData.hvacSystems.equipmentInventory.length,
    lightingZoneCount: auditData.lightingSystems.zones.length,
    envelopeDataPresent:
      (auditData.buildingEnvelope.wallsAndRoof.roofRValue ?? 0) > 0 ||
      (auditData.buildingEnvelope.wallsAndRoof.wallRValue ?? 0) > 0 ||
      (auditData.buildingEnvelope.infiltration.blowerDoorTestResult ?? 0) > 0,
    dhwDataPresent: dhw.heaterDetails.heaterType !== null,
    psdOperatingHours: psdHours,
  };
}

/**
 * Run the CT PSD Recommendation Engine on audit data; returns list of ECMs.
 * 
 * Algorithms:
 * 1. AC/HP Cooling upgrade (CT 2026 SEER2 targets)
 * 2. Heat Pump Heating upgrade (CT 2026 HSPF2 target)
 * 3. Gas Boiler upgrade (CT 2026 AFUE target)
 * 4. Gas Furnace upgrade (CT 2026 AFUE target)
 * 5. Attic/Roof Insulation (CT 2026 R-49 target)
 * 6. Wall Insulation (CT 2026 R-21 target)
 * 7. Air Sealing (25% blower door improvement target)
 * 8. LED Retrofit (non-LED to LED with cooling interactive bonus)
 * 9. Domestic Hot Water upgrade (heat pump water heater)
 * 10. Controls & Automation upgrade (programmable/BAS)
 * 11. Plug Load Management (power management on office equipment)
 */
export function runRecommendationEngine(auditData: AuditData): ECM[] {
  const ecms: ECM[] = [];
  const sqft = auditData.buildingMetadata.dimensions.totalGrossSqFt ?? 0;
  const euiResult = calculateEUI(auditData.utilityBaseline, sqft || null);
  const electricRate = getElectricRateFromBaseline(auditData.utilityBaseline);
  const gasRate = getGasRateFromBaseline(auditData.utilityBaseline);
  const gasRatePerKBTU = getGasRatePerKBTU(auditData.utilityBaseline);
  const buildingHasCentralAC = hasCentralAC(auditData);
  const primaryUseType = auditData.buildingMetadata.propertyDetails.primaryUseType;
  const psdHours = getAnnualOperatingHours(primaryUseType);

  const { hvacSystems, buildingEnvelope, lightingSystems, domesticHotWater, controlsAutomation, plugLoads } = auditData;
  const { equipmentInventory, efficiencyRatings } = hvacSystems;

  // ─── 1. AC/HP Cooling: target SEER2 (split 16.0 / package 14.3) ───
  const coolingEquipment = equipmentInventory.filter((eq) =>
    ["split_system", "heat_pump", "rtu"].includes(eq.equipmentType ?? "")
  );
  const baselineSeer = efficiencyRatings.seerRating ?? 0;
  if (coolingEquipment.length > 0 && baselineSeer > 0 && electricRate != null && electricRate > 0) {
    const totalTons = coolingEquipment.reduce((sum, eq) => {
      const cap = eq.capacity ?? 0;
      if (eq.capacityUnit === "tons") return sum + cap;
      if (eq.capacityUnit === "btu") return sum + cap / 12_000;
      return sum;
    }, 0);
    if (totalTons > 0) {
      const isPackage = coolingEquipment.some((eq) => eq.equipmentType === "rtu");
      const targetSeer = isPackage ? CT_TARGETS.SEER2_PACKAGE : CT_TARGETS.SEER2_SPLIT;
      if (baselineSeer < targetSeer) {
        const baselineKWh = annualCoolingKWh(totalTons, baselineSeer);
        const targetKWh = annualCoolingKWh(totalTons, targetSeer);
        const savingsKWh = baselineKWh - targetKWh;
        const annualSavingsUsd = savingsKWh * electricRate;
        const estCost = totalTons * 4000;
        const estRebate = totalTons * CT_REBATE_ESTIMATES.HEAT_PUMP_PER_TON;
        const netCost = Math.max(0, estCost - estRebate);
        const payback = paybackYears(netCost, annualSavingsUsd);
        ecms.push(createECM({
          name: `Upgrade AC/HP Cooling to ${targetSeer} SEER2`,
          category: "HVAC",
          description: `Replace existing cooling equipment (${baselineSeer} SEER2, ${totalTons} ton${totalTons > 1 ? "s" : ""}) with high-efficiency ${targetSeer} SEER2 system. CT PSD 2026 minimum for ${isPackage ? "package" : "split"} systems.`,
          annual_savings_usd: annualSavingsUsd,
          annual_savings_kwh: savingsKWh,
          est_cost: estCost,
          est_rebate: estRebate,
          payback_yrs: payback,
          ctReference: `CT PSD 2026 §SEER2 – ${isPackage ? "Package" : "Split"} System Target: ${targetSeer}`,
        }));
      }
    }
  }

  // ─── 2. HP Heating: target 8.5 HSPF2 ───
  const hpEquipment = equipmentInventory.filter((eq) => eq.equipmentType === "heat_pump");
  const hspf2Baseline = efficiencyRatings.copRating != null ? efficiencyRatings.copRating * 3.41 : 0;
  if (hpEquipment.length > 0 && hspf2Baseline > 0 && hspf2Baseline < CT_TARGETS.HSPF2 && electricRate != null && electricRate > 0) {
    const totalTons = hpEquipment.reduce((sum, eq) => {
      const cap = eq.capacity ?? 0;
      if (eq.capacityUnit === "tons") return sum + cap;
      if (eq.capacityUnit === "btu") return sum + cap / 12_000;
      return sum;
    }, 0);
    if (totalTons > 0) {
      const baselineKWh = annualHeatingKWhHP(totalTons, hspf2Baseline);
      const targetKWh = annualHeatingKWhHP(totalTons, CT_TARGETS.HSPF2);
      const savingsKWh = baselineKWh - targetKWh;
      const annualSavingsUsd = savingsKWh * electricRate;
      const estCost = totalTons * 4000;
      const estRebate = totalTons * CT_REBATE_ESTIMATES.HEAT_PUMP_PER_TON;
      const netCost = Math.max(0, estCost - estRebate);
      const payback = paybackYears(netCost, annualSavingsUsd);
      ecms.push(createECM({
        name: `Upgrade Heat Pump Heating to ${CT_TARGETS.HSPF2} HSPF2`,
        category: "HVAC",
        description: `Upgrade heat pump heating from estimated ${hspf2Baseline.toFixed(1)} HSPF2 to CT PSD 2026 target of ${CT_TARGETS.HSPF2} HSPF2 for ${totalTons} ton${totalTons > 1 ? "s" : ""} capacity.`,
        annual_savings_usd: annualSavingsUsd,
        annual_savings_kwh: savingsKWh,
        est_cost: estCost,
        est_rebate: estRebate,
        payback_yrs: payback,
        ctReference: `CT PSD 2026 §HSPF2 – Heat Pump Heating Target: ${CT_TARGETS.HSPF2}`,
      }));
    }
  }

  // ─── 3. Gas Boiler: target 94% AFUE ───
  const boilerEquipment = equipmentInventory.filter((eq) => eq.equipmentType === "boiler");
  const afueBaseline = efficiencyRatings.afueRating ?? 0;
  if (boilerEquipment.length > 0 && afueBaseline > 0 && afueBaseline < CT_TARGETS.AFUE_BOILER && gasRate != null && gasRate > 0) {
    const annualFuelKBTU = euiResult.annualFuelKBTU ?? 0;
    const heatingFraction = 0.7;
    const heatDeliveredBtu = annualFuelKBTU * heatingFraction * 1000;
    const baselineTherms = heatDeliveredBtu / (afueBaseline / 100) / 100_000;
    const targetTherms = heatDeliveredBtu / (CT_TARGETS.AFUE_BOILER / 100) / 100_000;
    const savingsTherms = baselineTherms - targetTherms;
    const annualSavingsUsd = savingsTherms * gasRate;
    const estCost = 12000;
    const estRebate = 500;
    const netCost = Math.max(0, estCost - estRebate);
    const payback = paybackYears(netCost, annualSavingsUsd);
    ecms.push(createECM({
      name: `Upgrade Gas Boiler to ${CT_TARGETS.AFUE_BOILER}% AFUE`,
      category: "HVAC",
      description: `Replace ${afueBaseline}% AFUE gas boiler with high-efficiency condensing boiler meeting CT PSD 2026 target of ${CT_TARGETS.AFUE_BOILER}% AFUE.`,
      annual_savings_usd: annualSavingsUsd,
      annual_savings_therms: savingsTherms,
      est_cost: estCost,
      est_rebate: estRebate,
      payback_yrs: payback,
      ctReference: `CT PSD 2026 §AFUE – Gas Boiler Target: ${CT_TARGETS.AFUE_BOILER}%`,
    }));
  }

  // ─── 4. Gas Furnace: target 95% AFUE ───
  const furnaceEquipment = equipmentInventory.filter((eq) => eq.equipmentType === "furnace");
  if (furnaceEquipment.length > 0 && afueBaseline > 0 && afueBaseline < CT_TARGETS.AFUE_FURNACE && gasRate != null && gasRate > 0) {
    const annualFuelKBTU = euiResult.annualFuelKBTU ?? 0;
    const heatingFraction = 0.7;
    const heatDeliveredBtu = annualFuelKBTU * heatingFraction * 1000;
    const baselineTherms = heatDeliveredBtu / (afueBaseline / 100) / 100_000;
    const targetTherms = heatDeliveredBtu / (CT_TARGETS.AFUE_FURNACE / 100) / 100_000;
    const savingsTherms = baselineTherms - targetTherms;
    const annualSavingsUsd = savingsTherms * gasRate;
    const estCost = 8000;
    const estRebate = 500;
    const netCost = Math.max(0, estCost - estRebate);
    const payback = paybackYears(netCost, annualSavingsUsd);
    ecms.push(createECM({
      name: `Upgrade Gas Furnace to ${CT_TARGETS.AFUE_FURNACE}% AFUE`,
      category: "HVAC",
      description: `Replace ${afueBaseline}% AFUE gas furnace with condensing furnace meeting CT PSD 2026 target of ${CT_TARGETS.AFUE_FURNACE}% AFUE.`,
      annual_savings_usd: annualSavingsUsd,
      annual_savings_therms: savingsTherms,
      est_cost: estCost,
      est_rebate: estRebate,
      payback_yrs: payback,
      ctReference: `CT PSD 2026 §AFUE – Gas Furnace Target: ${CT_TARGETS.AFUE_FURNACE}%`,
    }));
  }

  // ─── 5. Attic/Roof Insulation: target R-49 ───
  const roofR = buildingEnvelope.wallsAndRoof.roofRValue ?? 0;
  const roofArea = buildingEnvelope.wallsAndRoof.estimatedRoofAreaSqFt ?? 0;
  if (roofArea > 0 && roofR < CT_TARGETS.ATTIC_R_VALUE && gasRatePerKBTU != null && gasRatePerKBTU > 0) {
    const savedKBTU = calculateInsulationSavings(roofArea, roofR, CT_TARGETS.ATTIC_R_VALUE);
    const annualSavingsUsd = savedKBTU * gasRatePerKBTU;
    const estCost = roofArea * 4;
    const estRebate = roofArea * CT_REBATE_ESTIMATES.INSULATION_PER_SQFT;
    const netCost = Math.max(0, estCost - estRebate);
    const payback = paybackYears(netCost, annualSavingsUsd);
    ecms.push(createECM({
      name: `Attic Insulation to R-${CT_TARGETS.ATTIC_R_VALUE}`,
      category: "Envelope",
      description: `Increase attic insulation from R-${roofR || "uninsulated"} to R-${CT_TARGETS.ATTIC_R_VALUE} over ${roofArea.toLocaleString()} sq ft of roof area. Uses CT HDD=5,885 and UA heat loss formula.`,
      annual_savings_usd: annualSavingsUsd,
      annual_savings_therms: savedKBTU / 100,
      est_cost: estCost,
      est_rebate: estRebate,
      payback_yrs: payback,
      ctReference: `CT PSD 2026 §Envelope – Attic R-Value Target: R-${CT_TARGETS.ATTIC_R_VALUE} (HDD=5,885)`,
    }));
  }

  // ─── 6. Wall Insulation: target R-21 ───
  const wallR = buildingEnvelope.wallsAndRoof.wallRValue ?? 0;
  const wallArea = buildingEnvelope.wallsAndRoof.estimatedWallAreaSqFt ?? 0;
  if (wallArea > 0 && wallR > 0 && wallR < CT_TARGETS.WALL_R_VALUE && gasRatePerKBTU != null && gasRatePerKBTU > 0) {
    const savedKBTU = calculateInsulationSavings(wallArea, wallR, CT_TARGETS.WALL_R_VALUE);
    const annualSavingsUsd = savedKBTU * gasRatePerKBTU;
    const estCost = wallArea * 3; // ~$3/sqft for wall insulation
    const estRebate = wallArea * CT_REBATE_ESTIMATES.INSULATION_PER_SQFT * 0.75;
    const netCost = Math.max(0, estCost - estRebate);
    const payback = paybackYears(netCost, annualSavingsUsd);
    ecms.push(createECM({
      name: `Wall Insulation to R-${CT_TARGETS.WALL_R_VALUE}`,
      category: "Envelope",
      description: `Upgrade wall insulation from R-${wallR} to R-${CT_TARGETS.WALL_R_VALUE} across ${wallArea.toLocaleString()} sq ft of wall area. CT 2026 commercial wall standard.`,
      annual_savings_usd: annualSavingsUsd,
      annual_savings_therms: savedKBTU / 100,
      est_cost: estCost,
      est_rebate: estRebate,
      payback_yrs: payback,
      ctReference: `CT PSD 2026 §Envelope – Wall R-Value Target: R-${CT_TARGETS.WALL_R_VALUE}`,
    }));
  }

  // ─── 7. Air Sealing (blower door based) ───
  const blowerDoor = buildingEnvelope.infiltration.blowerDoorTestResult ?? 0;
  if (blowerDoor > 0 && gasRatePerKBTU != null && gasRatePerKBTU > 0) {
    const targetCfm50 = buildingEnvelope.infiltration.targetBlowerDoorCfm50 ??
      Math.round(blowerDoor * (1 - CT_TARGETS.AIR_SEALING_IMPROVEMENT_PCT / 100));
    if (blowerDoor > targetCfm50) {
      const savedKBTU = calculateInfiltrationSavings(blowerDoor, targetCfm50);
      const annualSavingsUsd = savedKBTU * gasRatePerKBTU;
      const estCost = 2500; // typical air sealing cost for small commercial
      const estRebate = CT_REBATE_ESTIMATES.AIR_SEALING_FLAT;
      const netCost = Math.max(0, estCost - estRebate);
      const payback = paybackYears(netCost, annualSavingsUsd);
      ecms.push(createECM({
        name: "Air Sealing & Infiltration Reduction",
        category: "Envelope",
        description: `Reduce air infiltration from ${blowerDoor.toLocaleString()} CFM50 to ${targetCfm50.toLocaleString()} CFM50 (${CT_TARGETS.AIR_SEALING_IMPROVEMENT_PCT}% improvement). Uses CT N_corr=14.8 correction factor.`,
        annual_savings_usd: annualSavingsUsd,
        annual_savings_therms: savedKBTU / 100,
        est_cost: estCost,
        est_rebate: estRebate,
        payback_yrs: payback,
        ctReference: `CT PSD 2026 §Infiltration – N_corr=14.8, HDD=5,885`,
      }));
    }
  }

  // ─── 8. LED Retrofit ───
  const LIGHTING_ANNUAL_HRS = psdHours ?? 3000;
  const LED_WATTAGE_RATIO = 0.4;
  const COOLING_BONUS_FACTOR = 0.35;

  let totalBaselineWatts = 0;
  let totalFixtureCount = 0;
  const nonLedTypes: string[] = [];
  for (const zone of lightingSystems.zones) {
    const bulbType = zone.bulbType;
    if (bulbType != null && bulbType !== "led") {
      const watts = zone.wattagePerFixture ?? 0;
      const count = zone.fixtureCount ?? 0;
      totalBaselineWatts += watts * count;
      totalFixtureCount += count;
      if (!nonLedTypes.includes(bulbType)) nonLedTypes.push(bulbType);
    }
  }
  if (totalBaselineWatts > 0 && totalFixtureCount > 0 && electricRate != null && electricRate > 0) {
    const baselineKWh = (totalBaselineWatts / 1000) * LIGHTING_ANNUAL_HRS;
    const targetKWh = baselineKWh * LED_WATTAGE_RATIO;
    const savingsKWh = baselineKWh - targetKWh;
    let annualSavingsUsd = savingsKWh * electricRate;
    if (buildingHasCentralAC) {
      annualSavingsUsd *= 1 + COOLING_BONUS_FACTOR;
    }
    const estCost = totalFixtureCount * 80;
    const estRebate = totalFixtureCount * CT_REBATE_ESTIMATES.LED_PER_FIXTURE;
    const netCost = Math.max(0, estCost - estRebate);
    const payback = paybackYears(netCost, annualSavingsUsd);
    const typeList = nonLedTypes.map((t) => t.replace(/_/g, " ")).join(", ");
    ecms.push(createECM({
      name: "LED Retrofit" + (buildingHasCentralAC ? " (incl. cooling bonus)" : ""),
      category: "Lighting",
      description: `Replace ${totalFixtureCount} non-LED fixtures (${typeList}) with LED equivalents. ${buildingHasCentralAC ? `Includes ${COOLING_BONUS_FACTOR * 100}% HVAC interactive cooling bonus. ` : ""}Operating hours: ${LIGHTING_ANNUAL_HRS.toLocaleString()} hrs/yr${psdHours ? " (CT PSD default)" : ""}.`,
      annual_savings_usd: annualSavingsUsd,
      annual_savings_kwh: savingsKWh,
      est_cost: estCost,
      est_rebate: estRebate,
      payback_yrs: payback,
      ctReference: `CT PSD 2026 §Lighting – LED Retrofit, ${psdHours ? `PSD Operating Hours: ${psdHours}` : "Default 3,000 hrs/yr"}`,
    }));
  }

  // ─── 9. Domestic Hot Water: upgrade to HPWH ───
  const dhw = domesticHotWater;
  const dhwType = dhw.heaterDetails.heaterType;
  const dhwEff = dhw.heaterDetails.efficiencyRating ?? 0;
  // Flag tank-type gas or electric water heaters with low efficiency
  if (dhwType && ["tank_electric", "tank_gas"].includes(dhwType)) {
    const baselineEF = dhwEff > 0 ? dhwEff : CT_TARGETS.TANK_WH_BASELINE_EF;
    const targetEF = CT_TARGETS.HPWH_EF;
    if (baselineEF < targetEF) {
      // Estimate DHW energy: ~20% of total energy for small commercial (CT typical)
      const totalSiteKBTU = euiResult.totalSiteKBTU ?? 0;
      const dhwFraction = 0.15; // 15% of total site energy for DHW
      const dhwKBTU = totalSiteKBTU * dhwFraction;
      if (dhwKBTU > 0) {
        const baselineDhwInput = dhwKBTU / baselineEF;
        const targetDhwInput = dhwKBTU / targetEF;
        const savingsKBTU = baselineDhwInput - targetDhwInput;
        // Convert to $ based on fuel type
        let annualSavingsUsd = 0;
        let savingsKWh = 0;
        let savingsTherms = 0;
        if (dhwType === "tank_electric" && electricRate) {
          savingsKWh = savingsKBTU / CONVERSION_FACTORS.KWH_TO_KBTU;
          annualSavingsUsd = savingsKWh * electricRate;
        } else if (dhwType === "tank_gas" && gasRatePerKBTU) {
          savingsTherms = savingsKBTU / 100;
          annualSavingsUsd = savingsKBTU * gasRatePerKBTU;
        }
        if (annualSavingsUsd > 0) {
          const estCost = 4500; // HPWH installed cost
          const estRebate = CT_REBATE_ESTIMATES.HPWH_FLAT;
          const netCost = Math.max(0, estCost - estRebate);
          const payback = paybackYears(netCost, annualSavingsUsd);
          ecms.push(createECM({
            name: "Heat Pump Water Heater (HPWH) Upgrade",
            category: "DHW",
            description: `Replace ${dhwType === "tank_electric" ? "electric" : "gas"} tank water heater (EF ${baselineEF.toFixed(2)}) with heat pump water heater (EF ${targetEF}). ${dhw.heaterDetails.tankCapacity ? `Tank size: ${dhw.heaterDetails.tankCapacity} gal.` : ""}`,
            annual_savings_usd: annualSavingsUsd,
            annual_savings_kwh: savingsKWh,
            annual_savings_therms: savingsTherms,
            est_cost: estCost,
            est_rebate: estRebate,
            payback_yrs: payback,
            ctReference: `CT PSD 2026 §DHW – HPWH Target EF: ${targetEF}`,
          }));
        }
      }
    }
  }

  // ─── 10. Controls & Automation Upgrade ───
  const controlSystem = controlsAutomation.systemType.controlSystem;
  if (controlSystem && ["manual_only", "programmable_thermostats"].includes(controlSystem)) {
    // Estimate 10-15% of total energy savings from BAS/smart controls
    const totalSiteKBTU = euiResult.totalSiteKBTU ?? 0;
    const controlsSavingsPct = controlSystem === "manual_only" ? 0.15 : 0.08; // 15% for manual, 8% for basic thermostats
    if (totalSiteKBTU > 0) {
      const savingsKBTU = totalSiteKBTU * controlsSavingsPct;
      // Split savings between electric and gas proportionally
      const electricKBTU = euiResult.annualElectricKBTU ?? 0;
      const fuelKBTU = euiResult.annualFuelKBTU ?? 0;
      const totalKBTU = electricKBTU + fuelKBTU;
      let annualSavingsUsd = 0;
      let savingsKWh = 0;
      let savingsTherms = 0;
      if (totalKBTU > 0) {
        const electricFraction = electricKBTU / totalKBTU;
        const electricSavingsKBTU = savingsKBTU * electricFraction;
        const fuelSavingsKBTU = savingsKBTU * (1 - electricFraction);
        savingsKWh = electricSavingsKBTU / CONVERSION_FACTORS.KWH_TO_KBTU;
        savingsTherms = fuelSavingsKBTU / 100;
        if (electricRate) annualSavingsUsd += savingsKWh * electricRate;
        if (gasRatePerKBTU) annualSavingsUsd += fuelSavingsKBTU * gasRatePerKBTU;
      }
      if (annualSavingsUsd > 0) {
        const isManualOnly = controlSystem === "manual_only";
        const estCost = isManualOnly ? 8000 : 3500; // BAS vs smart thermostat upgrade
        const estRebate = isManualOnly ? CT_REBATE_ESTIMATES.CONTROLS_UPGRADE_FLAT : CT_REBATE_ESTIMATES.SMART_THERMOSTAT * 4;
        const netCost = Math.max(0, estCost - estRebate);
        const payback = paybackYears(netCost, annualSavingsUsd);
        ecms.push(createECM({
          name: isManualOnly ? "Install Building Automation System (BAS)" : "Upgrade to Smart Controls",
          category: "Controls",
          description: `${isManualOnly ? "Install a basic BAS with scheduling, setback, and occupancy-based controls" : "Upgrade programmable thermostats to networked smart controls with occupancy sensing"}. Estimated ${(controlsSavingsPct * 100).toFixed(0)}% energy reduction from improved scheduling and setback.`,
          annual_savings_usd: annualSavingsUsd,
          annual_savings_kwh: savingsKWh,
          annual_savings_therms: savingsTherms,
          est_cost: estCost,
          est_rebate: estRebate,
          payback_yrs: payback,
          ctReference: `CT PSD 2026 §Controls – ${isManualOnly ? "BAS Installation" : "Smart Controls Upgrade"} (${(controlsSavingsPct * 100).toFixed(0)}% savings estimate)`,
        }));
      }
    }
  }

  // ─── 11. Plug Load Power Management ───
  const { officeEquipment } = plugLoads;
  const totalComputers = officeEquipment.computerCount ?? 0;
  const totalMonitors = officeEquipment.monitorCount ?? 0;
  const powerMgmt = officeEquipment.powerManagementEnabled;
  if ((totalComputers > 0 || totalMonitors > 0) && (powerMgmt === "no" || powerMgmt === "yes_some")) {
    // Estimate: each unmanaged computer/monitor wastes ~200 kWh/yr in standby/idle
    const unmanaged = powerMgmt === "no" ? totalComputers + totalMonitors : Math.ceil((totalComputers + totalMonitors) / 2);
    const savingsKWhPerDevice = 200;
    const savingsKWh = unmanaged * savingsKWhPerDevice;
    if (electricRate != null && electricRate > 0) {
      const annualSavingsUsd = savingsKWh * electricRate;
      const estCost = unmanaged * 15; // ~$15/device for power management setup
      const estRebate = 0;
      const netCost = Math.max(0, estCost - estRebate);
      const payback = paybackYears(netCost, annualSavingsUsd);
      ecms.push(createECM({
        name: "Plug Load Power Management",
        category: "Plug Loads",
        description: `Enable power management on ${unmanaged} unmanaged devices (computers/monitors). Estimated ${savingsKWhPerDevice} kWh/yr savings per device through sleep/standby optimization.`,
        annual_savings_usd: annualSavingsUsd,
        annual_savings_kwh: savingsKWh,
        est_cost: estCost,
        est_rebate: estRebate,
        payback_yrs: payback,
        ctReference: `CT PSD 2026 §Plug Loads – Power Management (200 kWh/device/yr benchmark)`,
      }));
    }
  }

  return ecms.sort((a, b) => {
    const order: Record<ECMPriority, number> = { High: 0, Medium: 1, Low: 2 };
    return order[a.priority] - order[b.priority];
  });
}
