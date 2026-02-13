// Connecticut Utility Providers Data
// Provider information for electric, gas, and water utilities in Connecticut

import type {
  ConnecticutElectricProvider,
  ConnecticutGasProvider,
  ElectricRateSchedule,
  GasRateSchedule,
} from "./audit-types";

// === Provider Option Types ===
export interface ProviderOption {
  value: string;
  label: string;
  description?: string;
}

export interface RateScheduleOption {
  value: string;
  label: string;
  description: string;
}

// === Electric Providers ===
export const ELECTRIC_PROVIDERS: ProviderOption[] = [
  { value: "eversource", label: "Eversource Energy", description: "Serves most of Connecticut" },
  { value: "united_illuminating", label: "United Illuminating (UI)", description: "Serves Greater New Haven and Bridgeport areas" },
  { value: "norwich_public_utilities", label: "Norwich Public Utilities", description: "Serves City of Norwich" },
  { value: "groton_utilities", label: "Groton Utilities", description: "Serves Town of Groton" },
  { value: "bozrah_light_power", label: "Bozrah Light & Power", description: "Serves Town of Bozrah" },
  { value: "south_norwalk_electric", label: "South Norwalk Electric & Water", description: "Serves South Norwalk" },
  { value: "third_taxing_district", label: "Third Taxing District", description: "Serves East Norwalk" },
  { value: "wallingford_electric", label: "Wallingford Electric Division", description: "Serves Town of Wallingford" },
  { value: "other", label: "Other", description: "Enter provider name" },
];

// === Electric Rate Schedules by Provider ===
export const EVERSOURCE_ELECTRIC_RATES: RateScheduleOption[] = [
  { value: "rate_1", label: "Rate 1 - Residential", description: "Standard residential service" },
  { value: "rate_30", label: "Rate 30 - Small General Service", description: "Under 10 kW demand" },
  { value: "rate_35", label: "Rate 35 - General Service TOD", description: "Time-of-day, under 100 kW" },
  { value: "rate_37", label: "Rate 37 - General Service Demand", description: "10-200 kW demand" },
  { value: "rate_115", label: "Rate 115 - Intermediate General Service", description: "200-350 kW demand" },
  { value: "rate_116", label: "Rate 116 - Large General Service", description: "350-1000 kW demand" },
  { value: "rate_117", label: "Rate 117 - Extra Large General Service", description: "Over 1000 kW demand" },
  { value: "other", label: "Other", description: "Enter rate schedule" },
];

export const UI_ELECTRIC_RATES: RateScheduleOption[] = [
  { value: "rate_1", label: "R - Residential", description: "Standard residential service" },
  { value: "rate_30", label: "GST - General Service Time-of-Use", description: "Small commercial" },
  { value: "rate_37", label: "GSD - General Service Demand", description: "Medium commercial" },
  { value: "rate_116", label: "LPT - Large Power Time-of-Use", description: "Large commercial" },
  { value: "other", label: "Other", description: "Enter rate schedule" },
];

export const MUNICIPAL_ELECTRIC_RATES: RateScheduleOption[] = [
  { value: "rate_1", label: "Residential", description: "Standard residential service" },
  { value: "rate_30", label: "Small Commercial", description: "Small business service" },
  { value: "rate_37", label: "Commercial", description: "Standard commercial service" },
  { value: "rate_116", label: "Large Commercial", description: "Large commercial/industrial" },
  { value: "other", label: "Other", description: "Enter rate schedule" },
];

// === Gas Providers ===
export const GAS_PROVIDERS: ProviderOption[] = [
  { value: "eversource_gas", label: "Eversource Gas (Yankee Gas)", description: "Formerly Yankee Gas, serves central CT" },
  { value: "southern_ct_gas", label: "Southern Connecticut Gas", description: "Serves southern CT coastal areas" },
  { value: "ct_natural_gas", label: "Connecticut Natural Gas (CNG)", description: "Serves Hartford and surrounding areas" },
  { value: "other", label: "Other", description: "Enter provider name" },
];

// === Gas Rate Schedules ===
export const GAS_RATE_SCHEDULES: RateScheduleOption[] = [
  { value: "residential", label: "Residential", description: "Residential heating and general use" },
  { value: "small_commercial", label: "Small Commercial", description: "Small commercial accounts" },
  { value: "commercial", label: "Commercial", description: "Standard commercial service" },
  { value: "large_commercial", label: "Large Commercial", description: "High-volume commercial" },
  { value: "interruptible", label: "Interruptible", description: "Interruptible service (lower rate)" },
  { value: "other", label: "Other", description: "Enter rate schedule" },
];

// === Water Providers ===
export const WATER_PROVIDERS: ProviderOption[] = [
  { value: "aquarion", label: "Aquarion Water Company", description: "Largest investor-owned water utility in CT" },
  { value: "ct_water", label: "Connecticut Water Company", description: "Serves central and eastern CT" },
  { value: "regional_water_authority", label: "Regional Water Authority", description: "Serves Greater New Haven" },
  { value: "municipal", label: "Municipal Water", description: "Town/city water department" },
  { value: "private_well", label: "Private Well", description: "Private well water source" },
  { value: "other", label: "Other", description: "Enter provider name" },
];

// === Helper Functions ===
export function getElectricProviderOptions(): ProviderOption[] {
  return ELECTRIC_PROVIDERS;
}

export function getGasProviderOptions(): ProviderOption[] {
  return GAS_PROVIDERS;
}

export function getWaterProviderOptions(): ProviderOption[] {
  return WATER_PROVIDERS;
}

export function getElectricRateScheduleOptions(provider: ConnecticutElectricProvider | null): RateScheduleOption[] {
  if (!provider) return [];

  switch (provider) {
    case "eversource":
      return EVERSOURCE_ELECTRIC_RATES;
    case "united_illuminating":
      return UI_ELECTRIC_RATES;
    case "norwich_public_utilities":
    case "groton_utilities":
    case "bozrah_light_power":
    case "south_norwalk_electric":
    case "third_taxing_district":
    case "wallingford_electric":
      return MUNICIPAL_ELECTRIC_RATES;
    case "other":
      return [{ value: "other", label: "Other", description: "Enter rate schedule" }];
    default:
      return [];
  }
}

export function getGasRateScheduleOptions(): RateScheduleOption[] {
  return GAS_RATE_SCHEDULES;
}

export function getProviderLabel(
  type: "electric" | "gas" | "water",
  value: string | null
): string {
  if (!value) return "Not selected";

  let providers: ProviderOption[];
  switch (type) {
    case "electric":
      providers = ELECTRIC_PROVIDERS;
      break;
    case "gas":
      providers = GAS_PROVIDERS;
      break;
    case "water":
      providers = WATER_PROVIDERS;
      break;
  }

  const provider = providers.find((p) => p.value === value);
  return provider?.label ?? value;
}

export function getRateScheduleLabel(
  type: "electric" | "gas",
  provider: ConnecticutElectricProvider | ConnecticutGasProvider | null,
  value: ElectricRateSchedule | GasRateSchedule | null
): string {
  if (!value) return "Not selected";

  let schedules: RateScheduleOption[];
  if (type === "electric") {
    schedules = getElectricRateScheduleOptions(provider as ConnecticutElectricProvider);
  } else {
    schedules = GAS_RATE_SCHEDULES;
  }

  const schedule = schedules.find((s) => s.value === value);
  return schedule?.label ?? value;
}

// === Primary Fuel Type Options ===
export interface FuelTypeOption {
  value: string;
  label: string;
  description: string;
}

export const PRIMARY_FUEL_TYPES: FuelTypeOption[] = [
  { value: "natural_gas", label: "Natural Gas", description: "Piped natural gas from utility" },
  { value: "propane", label: "Propane (LP Gas)", description: "Liquefied petroleum gas, tank delivery" },
  { value: "oil", label: "Heating Oil (#2 Fuel Oil)", description: "Oil tank delivery" },
  { value: "electric", label: "All-Electric", description: "Electric heating, no combustion fuel" },
  { value: "other", label: "Other", description: "Other fuel source" },
];

export function getPrimaryFuelTypeOptions(): FuelTypeOption[] {
  return PRIMARY_FUEL_TYPES;
}

export function getFuelTypeLabel(value: string | null): string {
  if (!value) return "Not selected";
  const fuelType = PRIMARY_FUEL_TYPES.find((f) => f.value === value);
  return fuelType?.label ?? value;
}
