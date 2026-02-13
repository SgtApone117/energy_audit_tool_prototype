/**
 * Zod schemas for audit input sections.
 * Use for runtime validation (e.g. when loading from localStorage or API).
 * Types remain in audit-types.ts; use these schemas at boundaries to parse/validate.
 */

import { z } from "zod";

// --- Enums / literals ---
const occupancyTypeSchema = z.enum([
  "office", "retail", "restaurant", "warehouse", "mixed_use", "other",
]);
const primaryUseTypeSchema = z.enum([
  "automotive", "grocery", "hotel_motel", "industrial", "large_office",
  "manufacturing", "medical_hospital", "multifamily", "other",
  "religious_convention", "restaurant", "retail", "school", "small_office",
  "university_college", "warehouse",
]);
const dayOfWeekSchema = z.enum([
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
]);
const seasonalVariationSchema = z.enum(["none", "mild", "significant"]);
const utilityBillFuelTypeSchema = z.enum(["electric", "natural_gas", "no_2_oil", "propane"]);
const primaryFuelTypeSchema = z.enum(["natural_gas", "propane", "oil", "electric", "other"]);
const gasUsageUnitSchema = z.enum(["therms", "ccf"]);
const waterUsageUnitSchema = z.enum(["gallons", "ccf"]);
const insulationTypeSchema = z.enum(["fiberglass", "spray_foam", "cellulose", "rigid_foam", "none", "unknown"]);
const exteriorMaterialSchema = z.enum(["brick", "metal", "stucco", "wood", "concrete", "other"]);
const windowPaneTypeSchema = z.enum(["single", "double", "triple"]);
const frameMaterialSchema = z.enum(["aluminum", "wood", "vinyl", "fiberglass"]);
const conditionRatingSchema = z.enum(["good", "fair", "poor", "none"]);
const gapSeveritySchema = z.enum(["none", "minor", "moderate", "severe"]);
const airLeakageAssessmentSchema = z.enum(["tight", "average", "leaky", "not_tested"]);
const hvacEquipmentTypeSchema = z.enum(["boiler", "chiller", "rtu", "split_system", "heat_pump", "furnace", "other"]);
const capacityUnitSchema = z.enum(["tons", "btu", "kw"]);
const fanScheduleSchema = z.enum(["auto", "continuous", "scheduled"]);
const filterConditionSchema = z.enum(["clean", "dirty", "very_dirty", "missing"]);
const coilConditionSchema = z.enum(["clean", "dirty", "damaged", "not_inspected"]);
const ductConditionSchema = z.enum(["good", "damaged", "missing", "na"]);
const bulbTypeSchema = z.enum(["led", "t8_fluorescent", "t12_fluorescent", "cfl", "incandescent", "metal_halide", "other"]);
const lightingControlTypeSchema = z.enum(["manual_switches", "occupancy_sensors", "daylight_harvesting", "timers", "dimming", "bas_controlled"]);
const waterHeaterTypeSchema = z.enum(["tank_electric", "tank_gas", "tankless_electric", "tankless_gas", "heat_pump", "boiler", "solar"]);
const pipeInsulationSchema = z.enum(["fully_insulated", "partially_insulated", "not_insulated", "unknown"]);
const controlSystemTypeSchema = z.enum(["manual_only", "programmable_thermostats", "basic_bas", "advanced_bas", "smart_building"]);
const calibrationStatusSchema = z.enum(["yes", "no", "unknown"]);

const nullableNumber = z.number().nullable();
const nullableString = z.string().nullable();
const optionalNumber = z.number().nullish();
const optionalString = z.string().nullish();

// --- Building Metadata ---
const propertyDetailsSchema = z.object({
  buildingName: z.string(),
  address: z.string(),
  yearBuilt: nullableNumber,
  occupancyType: occupancyTypeSchema.nullable(),
  primaryUseType: primaryUseTypeSchema.nullable(),
});

const dimensionsSchema = z.object({
  totalGrossSqFt: nullableNumber,
  netLeasableArea: nullableNumber,
  numberOfFloors: nullableNumber,
});

const dailyScheduleSchema = z.object({
  day: dayOfWeekSchema,
  isOpen: z.boolean(),
  openTime: nullableString,
  closeTime: nullableString,
});

const operationalProfileSchema = z.object({
  usePsdDefaults: z.boolean(),
  annualOperatingHours: nullableNumber,
  summerCoincidenceFactor: nullableNumber,
  winterCoincidenceFactor: nullableNumber,
});

const occupancyPatternsSchema = z.object({
  weeklyOperatingHours: z.string(),
  averageHeadcount: nullableNumber,
  schedule: z.array(dailyScheduleSchema),
  peakOccupancy: nullableNumber,
  occupancyDensity: nullableNumber,
  seasonalVariation: seasonalVariationSchema.nullable(),
  seasonalNotes: z.string(),
  operationalProfile: operationalProfileSchema,
});

export const buildingMetadataSchema = z.object({
  propertyDetails: propertyDetailsSchema,
  dimensions: dimensionsSchema,
  occupancyPatterns: occupancyPatternsSchema,
});

// --- Utility Baseline ---
const utilityBillRecordSchema = z.object({
  id: z.string(),
  month_start: z.string(),
  month_end: z.string(),
  fuel_type: utilityBillFuelTypeSchema,
  usage: nullableNumber,
  cost: nullableNumber,
  demand_kw: nullableNumber,
});

const electricAccountInfoSchema = z.object({
  provider: z.string().nullable(),
  providerOther: z.string(),
  accountNumber: z.string(),
  meterId: z.string(),
  rateSchedule: z.string().nullable(),
  rateScheduleOther: z.string(),
});

const gasAccountInfoSchema = z.object({
  provider: z.string().nullable(),
  providerOther: z.string(),
  accountNumber: z.string(),
  meterId: z.string(),
  rateSchedule: z.string().nullable(),
  rateScheduleOther: z.string(),
});

const waterAccountInfoSchema = z.object({
  provider: z.string().nullable(),
  providerOther: z.string(),
  accountNumber: z.string(),
  meterId: z.string(),
});

const electricUtilityEntrySchema = z.object({
  id: z.string(),
  month: z.string(),
  year: z.number(),
  usage: nullableNumber,
  cost: nullableNumber,
  peakDemand: nullableNumber,
  powerFactor: nullableNumber,
  billingDays: nullableNumber,
});

const gasUtilityEntrySchema = z.object({
  id: z.string(),
  month: z.string(),
  year: z.number(),
  usage: nullableNumber,
  cost: nullableNumber,
  usageUnit: gasUsageUnitSchema,
  billingDays: nullableNumber,
});

const waterUtilityEntrySchema = z.object({
  id: z.string(),
  month: z.string(),
  year: z.number(),
  usage: nullableNumber,
  cost: nullableNumber,
  usageUnit: waterUsageUnitSchema,
  billingDays: nullableNumber,
});

export const utilityBaselineSchema = z.object({
  primaryFuelType: primaryFuelTypeSchema.nullable(),
  utilityBillRecords: z.array(utilityBillRecordSchema),
  electricAccount: electricAccountInfoSchema,
  electricity: z.array(electricUtilityEntrySchema),
  gasAccount: gasAccountInfoSchema,
  gas: z.array(gasUtilityEntrySchema),
  waterAccount: waterAccountInfoSchema,
  water: z.array(waterUtilityEntrySchema),
  calculatedEUI: nullableNumber,
  electricEUI: nullableNumber,
  fuelEUI: nullableNumber,
  sourceEUI: nullableNumber,
  annualElectricCost: nullableNumber,
  annualFuelCost: nullableNumber,
  annualWaterCost: nullableNumber,
});

// --- Building Envelope ---
const wallsAndRoofSchema = z.object({
  wallInsulationType: insulationTypeSchema.nullable(),
  wallRValue: nullableNumber,
  exteriorWallMaterial: exteriorMaterialSchema.nullable(),
  roofInsulationType: insulationTypeSchema.nullable(),
  roofRValue: nullableNumber,
  estimatedWallAreaSqFt: nullableNumber,
  estimatedRoofAreaSqFt: nullableNumber,
  targetWallRValue: nullableNumber,
  targetRoofRValue: nullableNumber,
});

const windowsAndDoorsSchema = z.object({
  windowPaneType: windowPaneTypeSchema.nullable(),
  frameMaterial: frameMaterialSchema.nullable(),
  weatherStrippingCondition: conditionRatingSchema.nullable(),
  approximateWindowCount: nullableNumber,
  approximateDoorCount: nullableNumber,
});

const infiltrationSchema = z.object({
  visibleGapsCracks: gapSeveritySchema.nullable(),
  draftyAreasNoted: z.string(),
  blowerDoorTestResult: nullableNumber,
  airLeakageAssessment: airLeakageAssessmentSchema.nullable(),
  targetBlowerDoorCfm50: nullableNumber,
});

export const buildingEnvelopeSchema = z.object({
  wallsAndRoof: wallsAndRoofSchema,
  windowsAndDoors: windowsAndDoorsSchema,
  infiltration: infiltrationSchema,
});

// --- HVAC ---
const hvacEquipmentSchema = z.object({
  id: z.string(),
  equipmentType: hvacEquipmentTypeSchema.nullable(),
  manufacturer: z.string(),
  modelNumber: z.string(),
  serialNumber: z.string(),
  ageYearInstalled: nullableNumber,
  capacity: nullableNumber,
  capacityUnit: capacityUnitSchema.nullable(),
  photos: z.array(z.string()),
});

const efficiencyRatingsSchema = z.object({
  seerRating: nullableNumber,
  afueRating: nullableNumber,
  copRating: nullableNumber,
  eerRating: nullableNumber,
});

const operationalSettingsSchema = z.object({
  heatingSetpoint: nullableNumber,
  coolingSetpoint: nullableNumber,
  fanSchedule: fanScheduleSchema.nullable(),
  economizerPresent: z.boolean().nullable(),
  economizerFunctional: z.boolean().nullable(),
});

const maintenanceConditionSchema = z.object({
  filterCondition: filterConditionSchema.nullable(),
  lastFilterChange: z.string(),
  coilCondition: coilConditionSchema.nullable(),
  ductInsulationCondition: ductConditionSchema.nullable(),
  generalMaintenanceNotes: z.string(),
});

export const hvacSystemsSchema = z.object({
  equipmentInventory: z.array(hvacEquipmentSchema),
  efficiencyRatings: efficiencyRatingsSchema,
  operationalSettings: operationalSettingsSchema,
  maintenanceCondition: maintenanceConditionSchema,
});

// --- Lighting ---
const lightingZoneSchema = z.object({
  id: z.string(),
  zoneName: z.string(),
  bulbType: bulbTypeSchema.nullable(),
  wattagePerFixture: nullableNumber,
  fixtureCount: nullableNumber,
  totalZoneWattage: nullableNumber,
  photos: z.array(z.string()),
});

export const lightingSystemsSchema = z.object({
  zones: z.array(lightingZoneSchema),
  controls: z.object({
    controlTypes: z.array(lightingControlTypeSchema),
    occupancySensorType: z.enum(["pir", "ultrasonic", "dual_tech", "na"]).nullable(),
    daylightSensorType: z.enum(["photocell", "integrated", "na"]).nullable(),
  }),
  visualAssessment: z.object({
    overLitAreasObserved: z.boolean().nullable(),
    overLitAreasDescription: z.string(),
    lightsOnInUnoccupiedSpaces: z.boolean().nullable(),
    notes: z.string(),
  }),
});

// --- Plug Loads ---
export const plugLoadsSchema = z.object({
  officeEquipment: z.object({
    computerCount: nullableNumber,
    monitorCount: nullableNumber,
    printerCopierCount: nullableNumber,
    powerManagementEnabled: z.enum(["yes_all", "yes_some", "no", "unknown"]).nullable(),
  }),
  appliances: z.object({
    vendingMachineCount: nullableNumber,
    vendingMachinesHaveMisers: z.enum(["yes", "no", "some"]).nullable(),
    breakroomRefrigeratorCount: nullableNumber,
    waterCoolerCount: nullableNumber,
    otherAppliances: z.string(),
  }),
  specialtyEquipment: z.object({
    serverRoomPresent: z.boolean().nullable(),
    serverRoomCooling: z.enum(["dedicated_ac", "building_hvac", "none", "na"]).nullable(),
    industrialMotorsPresent: z.boolean().nullable(),
    motorInventory: z.string(),
    commercialKitchenEquipment: z.string(),
    otherSpecialtyLoads: z.string(),
  }),
});

// --- Domestic Hot Water ---
export const domesticHotWaterSchema = z.object({
  heaterDetails: z.object({
    heaterType: waterHeaterTypeSchema.nullable(),
    tankCapacity: nullableNumber,
    ageYearInstalled: nullableNumber,
    efficiencyRating: nullableNumber,
    manufacturerModel: z.string(),
  }),
  setpoints: z.object({
    currentTemperatureSetting: nullableNumber,
    recommendedSettingMet: z.boolean().nullable(),
  }),
  distribution: z.object({
    hotWaterPipeInsulation: pipeInsulationSchema.nullable(),
    recirculatingPumpPresent: z.boolean().nullable(),
    recirculatingPumpControlled: z.enum(["timer", "demand", "continuous", "na"]).nullable(),
  }),
});

// --- Controls & Automation ---
export const controlsAutomationSchema = z.object({
  systemType: z.object({
    controlSystem: controlSystemTypeSchema.nullable(),
    basManufacturer: z.string(),
    systemAge: nullableNumber,
  }),
  sequencing: z.object({
    simultaneousHeatingCoolingObserved: z.boolean().nullable(),
    zoneConflictsNoted: z.string(),
  }),
  sensors: z.object({
    co2SensorsPresent: z.boolean().nullable(),
    co2SensorsCalibrated: calibrationStatusSchema.nullable(),
    outsideAirTempSensorPresent: z.boolean().nullable(),
    oatSensorCalibrated: calibrationStatusSchema.nullable(),
    otherSensors: z.string(),
  }),
});

// --- Concerns ---
const concernEntrySchema = z.object({
  id: z.string(),
  summary: z.string(),
  detail: z.string(),
});

export const concernsSchema = z.object({
  entries: z.array(concernEntrySchema),
});

// --- Media ---
const auditPhotoSchema = z.object({
  id: z.string(),
  module: z.string(),
  category: z.string().optional(),
  equipmentId: z.string().nullable().optional(),
  caption: z.string(),
  blobUrl: z.string().optional(),
  fileName: z.string().optional(),
  timestamp: z.string().optional(),
});

export const mediaSchema = z.object({
  photos: z.array(auditPhotoSchema),
});

// --- Full Audit Data ---
export const auditDataSchema = z.object({
  jobId: z.string(),
  lastUpdated: z.coerce.date(),
  buildingMetadata: buildingMetadataSchema,
  utilityBaseline: utilityBaselineSchema,
  buildingEnvelope: buildingEnvelopeSchema,
  hvacSystems: hvacSystemsSchema,
  lightingSystems: lightingSystemsSchema,
  plugLoads: plugLoadsSchema,
  domesticHotWater: domesticHotWaterSchema,
  controlsAutomation: controlsAutomationSchema,
  concerns: concernsSchema,
  media: mediaSchema,
});

export type AuditDataSchemaType = z.infer<typeof auditDataSchema>;

/**
 * Parse and validate unknown input as AuditData. Returns result object.
 * Use when loading from localStorage or API.
 */
export function parseAuditData(input: unknown) {
  return auditDataSchema.safeParse(input);
}
