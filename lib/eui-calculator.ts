// EUI Calculator Module
// Enhanced calculations for Energy Use Intensity metrics

import type {
  ElectricUtilityEntry,
  GasUtilityEntry,
  PrimaryFuelType,
  UtilityBaseline,
} from "./audit-types";

// === Conversion Constants (Connecticut 2026 PSD / Utility Bill standards) ===
export const CONVERSION_FACTORS = {
  // Electric: 1 kWh = 3,412 Btu
  KWH_TO_KBTU: 3.412,

  // Natural gas: 1 CCF = 102,900 Btu
  CCF_NATURAL_GAS_TO_KBTU: 102.9,
  THERM_TO_KBTU: 100,           // 1 therm = 100 kBTU (when usage entered in therms)

  // Oil: 1 gallon = 138,690 Btu
  OIL_GAL_TO_KBTU: 138.69,

  // Propane: 1 gallon = 91,330 Btu
  PROPANE_GAL_TO_KBTU: 91.33,

  // Source energy factors (site-to-source ratios)
  ELECTRIC_SOURCE_FACTOR: 2.80,
  GAS_SOURCE_FACTOR: 1.05,
  PROPANE_SOURCE_FACTOR: 1.01,
  OIL_SOURCE_FACTOR: 1.01,
} as const;

// === Result Types ===
export interface EUICalculationResult {
  // Site EUI metrics
  siteEUI: number | null;           // Total site kBTU/sqft/yr
  electricEUI: number | null;       // Electric kBTU/sqft/yr
  fuelEUI: number | null;           // Fuel kBTU/sqft/yr

  // Source EUI
  sourceEUI: number | null;         // Total source kBTU/sqft/yr

  // Energy totals
  annualElectricKWh: number | null;
  annualElectricKBTU: number | null;
  annualFuelKBTU: number | null;
  totalSiteKBTU: number | null;
  totalSourceKBTU: number | null;

  // Cost metrics
  annualElectricCost: number | null;
  annualFuelCost: number | null;
  annualWaterCost: number | null;
  totalUtilityCost: number | null;
  costPerSqFt: number | null;

  // Electric specific
  avgElectricCostPerKWh: number | null;
  avgPeakDemand: number | null;

  // Fuel specific
  avgFuelCostPerUnit: number | null;

  // Data quality
  electricMonthsWithData: number;
  fuelMonthsWithData: number;
  hasCompleteYear: boolean;
}

// === Helper Functions ===
function countValidEntries(
  entries: { usage: number | null; cost: number | null }[]
): number {
  return entries.filter((e) => e.usage !== null || e.cost !== null).length;
}

function sumUsage(entries: { usage: number | null }[]): number {
  return entries.reduce((sum, e) => sum + (e.usage ?? 0), 0);
}

function sumCost(entries: { cost: number | null }[]): number {
  return entries.reduce((sum, e) => sum + (e.cost ?? 0), 0);
}

function avgPeakDemand(entries: ElectricUtilityEntry[]): number | null {
  const withDemand = entries.filter((e) => e.peakDemand !== null);
  if (withDemand.length === 0) return null;
  return withDemand.reduce((sum, e) => sum + (e.peakDemand ?? 0), 0) / withDemand.length;
}

// === Fuel Conversion Functions ===
export function convertGasToKBTU(
  entries: GasUtilityEntry[],
  primaryFuelType: PrimaryFuelType | null
): number {
  if (entries.length === 0) return 0;

  let totalKBTU = 0;

  for (const entry of entries) {
    if (entry.usage === null) continue;

    let usage = entry.usage;

    // Convert to kBTU based on fuel type and unit (CT 2026 PSD conversion factors)
    switch (primaryFuelType) {
      case "natural_gas":
        if (entry.usageUnit === "ccf") {
          totalKBTU += usage * CONVERSION_FACTORS.CCF_NATURAL_GAS_TO_KBTU; // 1 CCF = 102,900 Btu
        } else {
          totalKBTU += usage * CONVERSION_FACTORS.THERM_TO_KBTU; // therms
        }
        break;
      case "propane":
        totalKBTU += usage * CONVERSION_FACTORS.PROPANE_GAL_TO_KBTU; // gallons
        break;
      case "oil":
        totalKBTU += usage * CONVERSION_FACTORS.OIL_GAL_TO_KBTU; // gallons
        break;
      default:
        if (entry.usageUnit === "ccf") {
          totalKBTU += usage * CONVERSION_FACTORS.CCF_NATURAL_GAS_TO_KBTU;
        } else {
          totalKBTU += usage * CONVERSION_FACTORS.THERM_TO_KBTU;
        }
    }
  }

  return totalKBTU;
}

export function getSourceFactor(fuelType: PrimaryFuelType | null): number {
  switch (fuelType) {
    case "natural_gas":
      return CONVERSION_FACTORS.GAS_SOURCE_FACTOR;
    case "propane":
      return CONVERSION_FACTORS.PROPANE_SOURCE_FACTOR;
    case "oil":
      return CONVERSION_FACTORS.OIL_SOURCE_FACTOR;
    default:
      return CONVERSION_FACTORS.GAS_SOURCE_FACTOR;
  }
}

// === Main Calculator Function ===
export function calculateEUI(
  utilityBaseline: UtilityBaseline,
  totalGrossSqFt: number | null
): EUICalculationResult {
  const { electricity, gas, primaryFuelType } = utilityBaseline;

  // Count data quality
  const electricMonthsWithData = countValidEntries(electricity);
  const fuelMonthsWithData = countValidEntries(gas);
  const hasCompleteYear = electricMonthsWithData >= 12;

  // Initialize result with nulls
  const result: EUICalculationResult = {
    siteEUI: null,
    electricEUI: null,
    fuelEUI: null,
    sourceEUI: null,
    annualElectricKWh: null,
    annualElectricKBTU: null,
    annualFuelKBTU: null,
    totalSiteKBTU: null,
    totalSourceKBTU: null,
    annualElectricCost: null,
    annualFuelCost: null,
    annualWaterCost: null,
    totalUtilityCost: null,
    costPerSqFt: null,
    avgElectricCostPerKWh: null,
    avgPeakDemand: null,
    avgFuelCostPerUnit: null,
    electricMonthsWithData,
    fuelMonthsWithData,
    hasCompleteYear,
  };

  // Calculate electric totals
  if (electricMonthsWithData > 0) {
    const totalKWh = sumUsage(electricity);
    const totalElectricCost = sumCost(electricity);

    result.annualElectricKWh = Math.round(totalKWh);
    result.annualElectricKBTU = Math.round(totalKWh * CONVERSION_FACTORS.KWH_TO_KBTU);
    result.annualElectricCost = Math.round(totalElectricCost * 100) / 100;
    result.avgPeakDemand = avgPeakDemand(electricity);

    if (totalKWh > 0 && totalElectricCost > 0) {
      result.avgElectricCostPerKWh = Math.round((totalElectricCost / totalKWh) * 1000) / 1000;
    }
  }

  // Calculate fuel totals (only if not all-electric)
  if (fuelMonthsWithData > 0 && primaryFuelType !== "electric") {
    const fuelKBTU = convertGasToKBTU(gas, primaryFuelType);
    const totalFuelCost = sumCost(gas);
    const totalFuelUsage = sumUsage(gas);

    result.annualFuelKBTU = Math.round(fuelKBTU);
    result.annualFuelCost = Math.round(totalFuelCost * 100) / 100;

    if (totalFuelUsage > 0 && totalFuelCost > 0) {
      result.avgFuelCostPerUnit = Math.round((totalFuelCost / totalFuelUsage) * 100) / 100;
    }
  }

  // Calculate water cost
  if (utilityBaseline.water.length > 0) {
    const totalWaterCost = sumCost(utilityBaseline.water);
    result.annualWaterCost = Math.round(totalWaterCost * 100) / 100;
  }

  // Calculate total utility cost
  result.totalUtilityCost = Math.round(
    ((result.annualElectricCost ?? 0) +
      (result.annualFuelCost ?? 0) +
      (result.annualWaterCost ?? 0)) * 100
  ) / 100;

  // Calculate site energy totals
  result.totalSiteKBTU = Math.round(
    (result.annualElectricKBTU ?? 0) + (result.annualFuelKBTU ?? 0)
  );

  // Calculate source energy totals
  const electricSourceKBTU = (result.annualElectricKBTU ?? 0) * CONVERSION_FACTORS.ELECTRIC_SOURCE_FACTOR;
  const fuelSourceFactor = getSourceFactor(primaryFuelType);
  const fuelSourceKBTU = (result.annualFuelKBTU ?? 0) * fuelSourceFactor;
  result.totalSourceKBTU = Math.round(electricSourceKBTU + fuelSourceKBTU);

  // Calculate EUI metrics (require square footage and at least 12 months of electric data)
  if (totalGrossSqFt && totalGrossSqFt > 0 && hasCompleteYear) {
    // Site EUI
    if (result.annualElectricKBTU !== null) {
      result.electricEUI = Math.round((result.annualElectricKBTU / totalGrossSqFt) * 10) / 10;
    }

    if (result.annualFuelKBTU !== null && result.annualFuelKBTU > 0) {
      result.fuelEUI = Math.round((result.annualFuelKBTU / totalGrossSqFt) * 10) / 10;
    }

    if (result.totalSiteKBTU && result.totalSiteKBTU > 0) {
      result.siteEUI = Math.round((result.totalSiteKBTU / totalGrossSqFt) * 10) / 10;
    }

    // Source EUI
    if (result.totalSourceKBTU && result.totalSourceKBTU > 0) {
      result.sourceEUI = Math.round((result.totalSourceKBTU / totalGrossSqFt) * 10) / 10;
    }

    // Cost per square foot
    if (result.totalUtilityCost && result.totalUtilityCost > 0) {
      result.costPerSqFt = Math.round((result.totalUtilityCost / totalGrossSqFt) * 100) / 100;
    }
  }

  return result;
}

// === Benchmark Data ===
export interface EUIBenchmark {
  occupancyType: string;
  median: number;
  percentile25: number;
  percentile75: number;
  unit: string;
}

export const EUI_BENCHMARKS: Record<string, EUIBenchmark> = {
  office: {
    occupancyType: "Office",
    median: 92,
    percentile25: 66,
    percentile75: 137,
    unit: "kBTU/sqft/yr",
  },
  retail: {
    occupancyType: "Retail",
    median: 70,
    percentile25: 45,
    percentile75: 112,
    unit: "kBTU/sqft/yr",
  },
  restaurant: {
    occupancyType: "Restaurant",
    median: 432,
    percentile25: 265,
    percentile75: 690,
    unit: "kBTU/sqft/yr",
  },
  warehouse: {
    occupancyType: "Warehouse",
    median: 37,
    percentile25: 22,
    percentile75: 66,
    unit: "kBTU/sqft/yr",
  },
  mixed_use: {
    occupancyType: "Mixed Use",
    median: 85,
    percentile25: 55,
    percentile75: 130,
    unit: "kBTU/sqft/yr",
  },
};

export function getBenchmark(occupancyType: string | null): EUIBenchmark | null {
  if (!occupancyType) return null;
  return EUI_BENCHMARKS[occupancyType] ?? null;
}

export function getEUIPerformanceRating(
  eui: number | null,
  occupancyType: string | null
): "good" | "average" | "poor" | null {
  if (eui === null || !occupancyType) return null;

  const benchmark = getBenchmark(occupancyType);
  if (!benchmark) return null;

  if (eui <= benchmark.percentile25) return "good";
  if (eui <= benchmark.percentile75) return "average";
  return "poor";
}

// === Data Completeness Helpers ===
export function getDataCompletenessMessage(result: EUICalculationResult): string {
  const { electricMonthsWithData, fuelMonthsWithData, hasCompleteYear } = result;

  if (hasCompleteYear) {
    if (fuelMonthsWithData >= 12) {
      return "Complete 12-month data for electric and fuel";
    }
    if (fuelMonthsWithData > 0) {
      return `12 months electric, ${fuelMonthsWithData} months fuel data`;
    }
    return "Complete 12-month electric data";
  }

  return `${electricMonthsWithData} months of electric data (12 needed for EUI)`;
}
