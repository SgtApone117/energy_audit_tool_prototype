// Audit Data Entry Types

import type {
  AuditPhoto,
  ModuleMedia,
  MediaModule,
  PhotoCategory,
} from "./media-types";

// Re-export media types for convenience
export type { AuditPhoto, ModuleMedia, MediaModule, PhotoCategory };
export { PHOTO_CATEGORY_LABELS, PHOTO_CATEGORY_COLORS } from "./media-types";

// === Tab Navigation ===
export type AuditTab = "input" | "recommendations" | "refine" | "report";
export type RefineSection = "recommendedMeasures" | "notes" | "declinedMeasures";

// === ECM (Engine-generated measure) for RecommendationEngine / Refine & Report ===
export type ECMPriority = "High" | "Medium" | "Low";

export interface ECM {
  id: string;
  name: string;
  category: string;
  description: string;
  annual_savings_usd: number;
  annual_savings_kwh: number;
  annual_savings_therms: number;
  est_cost: number;
  est_rebate: number;
  payback_yrs: number;
  priority: ECMPriority;
  /** CT PSD standard or algorithm reference */
  ctReference: string;
  /** Whether the user has accepted this ECM for the report */
  accepted: boolean;
}

/** Stored results from a recommendation engine run */
export interface EngineRunResult {
  ecms: ECM[];
  ranAt: Date;
  inputSummary: EngineInputSummary;
}

/** Summary of input data used when the engine ran */
export interface EngineInputSummary {
  buildingType: string | null;
  sqft: number | null;
  electricMonths: number;
  fuelMonths: number;
  hvacEquipmentCount: number;
  lightingZoneCount: number;
  envelopeDataPresent: boolean;
  dhwDataPresent: boolean;
  psdOperatingHours: number | null;
}

// === Measure Types for Refine Tab ===
export interface MeasurePhoto {
  id: string;
  url: string;
  caption: string;
}

export interface Measure {
  id: string;
  category: string;
  name: string;
  description: string;
  estimatedCost: number | null;
  estimatedSavings: number | null;
  photos: MeasurePhoto[];
  notes: string;
  baseValue: string;
  improvedValue: string;
}

export interface DeclinedMeasure extends Measure {
  declineReason: string;
}

export interface AuditNote {
  id: string;
  section: string;
  content: string;
  createdAt: Date;
}

export interface RefineData {
  recommendedMeasures: Measure[];
  declinedMeasures: DeclinedMeasure[];
  notes: AuditNote[];
}

// === Report Draft (editable report content; does not affect calculations) ===

/** Per-section editable content for Snugg-style report (Cover, Concerns, etc.) */
export interface ReportSectionContent {
  title: string;
  body: string;
}

/** Cover page: client/auditor info and optional cover image */
export interface ReportCoverPage {
  /** Auditor name (e.g. "Sherryl K") */
  auditorName: string;
  /** Auditor email */
  auditorEmail: string;
  /** Company name (e.g. "Amateus") */
  companyName: string;
  /** Optional cover image URL (blob or upload) */
  coverImageUrl: string;
  /** Optional subtitle or report title override */
  reportTitle: string;
  /** Optional intro text below the cover block */
  introText: string;
}

export interface ReportDraft {
  /** Optional preliminary report paragraph shown below Summary heading */
  summaryIntro: string;
  /** Custom description text per measure (key: "ecm-{index}" or "custom-{measureId}") */
  measureDescriptions: Record<string, string>;
  /** Notes section at end of report */
  notes: string;
  /** Optional footnote below summary (e.g. rebate disclaimer) */
  summaryFootnote: string;
  /** Snugg-style cover page (client/auditor, image) */
  coverPage: ReportCoverPage;
  /** Per-section content keyed by report section id (cover, concerns, energyUse, etc.) */
  reportSectionContent: Record<string, ReportSectionContent>;
}

export function createEmptyReportDraft(): ReportDraft {
  return {
    summaryIntro: "",
    measureDescriptions: {},
    notes: "",
    summaryFootnote: "",
    coverPage: {
      auditorName: "",
      auditorEmail: "",
      companyName: "",
      coverImageUrl: "",
      reportTitle: "",
      introText: "",
    },
    reportSectionContent: {},
  };
}

// === Building Metadata ===
export interface PropertyDetails {
  buildingName: string;
  address: string;
  yearBuilt: number | null;
  occupancyType: OccupancyType | null;      // Keep for EUI benchmarks
  primaryUseType: PrimaryUseType | null;    // CT PSD use type
}

export type OccupancyType =
  | "office"
  | "retail"
  | "restaurant"
  | "warehouse"
  | "mixed_use"
  | "other";

// CT PSD 2026 Primary Use Types (Connecticut 2026 PSD standards)
export type PrimaryUseType =
  | "automotive"
  | "grocery"
  | "hotel_motel"
  | "industrial"
  | "large_office"
  | "manufacturing"
  | "medical_hospital"
  | "multifamily"
  | "other"
  | "religious_convention"
  | "restaurant"
  | "retail"
  | "school"
  | "small_office"
  | "university_college"
  | "warehouse";

export interface Dimensions {
  totalGrossSqFt: number | null;
  netLeasableArea: number | null;
  numberOfFloors: number | null;
}

export type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export interface DailySchedule {
  day: DayOfWeek;
  isOpen: boolean;
  openTime: string | null;  // "08:00" format
  closeTime: string | null; // "18:00" format
}

export type SeasonalVariation = "none" | "mild" | "significant";

export interface OperationalProfile {
  usePsdDefaults: boolean;  // When true, use CT PSD 2026 defaults; when false, user may override H and CF
  annualOperatingHours: number | null;
  summerCoincidenceFactor: number | null;
  winterCoincidenceFactor: number | null;
}

export interface OccupancyPatterns {
  // Existing fields (kept for backwards compatibility)
  weeklyOperatingHours: string; // Summary/notes field
  averageHeadcount: number | null;

  // New granular fields
  schedule: DailySchedule[];
  peakOccupancy: number | null;        // Max occupancy at busiest times
  occupancyDensity: number | null;     // Auto-calculated: sqft / averageHeadcount
  seasonalVariation: SeasonalVariation | null;
  seasonalNotes: string;
  operationalProfile: OperationalProfile;  // CT PSD operational data
}

// === Utility Bill Record (simplified per-bill module) ===
export type UtilityBillFuelType =
  | "electric"
  | "natural_gas"
  | "no_2_oil"
  | "propane";

export interface UtilityBillRecord {
  id: string;
  month_start: string;   // ISO date "YYYY-MM-DD" (first day of billing period)
  month_end: string;    // ISO date "YYYY-MM-DD" (last day of billing period)
  fuel_type: UtilityBillFuelType;
  usage: number | null; // in native units: kWh (electric), CCF (gas), Gal (oil/propane)
  cost: number | null;
  demand_kw: number | null; // Electric only
}

// === Legacy Utility Entry (kept for backwards compatibility) ===
export interface UtilityEntry {
  month: string;
  year: number;
  usage: number | null;
  cost: number | null;
}

// === Enhanced Utility Entry Types ===
export interface ElectricUtilityEntry {
  id: string;
  month: string;
  year: number;
  usage: number | null;        // kWh
  cost: number | null;
  peakDemand: number | null;   // kW
  powerFactor: number | null;  // 0-1
  billingDays: number | null;
}

export interface GasUtilityEntry {
  id: string;
  month: string;
  year: number;
  usage: number | null;
  cost: number | null;
  usageUnit: GasUsageUnit;
  billingDays: number | null;
}

export interface WaterUtilityEntry {
  id: string;
  month: string;
  year: number;
  usage: number | null;
  cost: number | null;
  usageUnit: WaterUsageUnit;
  billingDays: number | null;
}

// === Usage Unit Types ===
export type GasUsageUnit = "therms" | "ccf";
export type WaterUsageUnit = "gallons" | "ccf";

// === Connecticut Utility Providers ===
export type ConnecticutElectricProvider =
  | "eversource"
  | "united_illuminating"
  | "norwich_public_utilities"
  | "groton_utilities"
  | "bozrah_light_power"
  | "south_norwalk_electric"
  | "third_taxing_district"
  | "wallingford_electric"
  | "other";

export type ConnecticutGasProvider =
  | "eversource_gas"
  | "southern_ct_gas"
  | "ct_natural_gas"
  | "yankee_gas"
  | "other";

export type ConnecticutWaterProvider =
  | "aquarion"
  | "ct_water"
  | "regional_water_authority"
  | "municipal"
  | "private_well"
  | "other";

// === Primary Fuel Type ===
export type PrimaryFuelType =
  | "natural_gas"
  | "propane"
  | "oil"
  | "electric"
  | "other";

// === Rate Schedule Types ===
export type ElectricRateSchedule =
  | "rate_1"      // Residential
  | "rate_30"     // Small General Service
  | "rate_35"     // General Service Time-of-Day
  | "rate_37"     // General Service Demand
  | "rate_115"    // Small Commercial
  | "rate_116"    // Medium Commercial
  | "rate_117"    // Large Commercial
  | "other";

export type GasRateSchedule =
  | "residential"
  | "small_commercial"
  | "commercial"
  | "large_commercial"
  | "interruptible"
  | "other";

// === Account Info Interfaces ===
export interface ElectricAccountInfo {
  provider: ConnecticutElectricProvider | null;
  providerOther: string;
  accountNumber: string;
  meterId: string;
  rateSchedule: ElectricRateSchedule | null;
  rateScheduleOther: string;
}

export interface GasAccountInfo {
  provider: ConnecticutGasProvider | null;
  providerOther: string;
  accountNumber: string;
  meterId: string;
  rateSchedule: GasRateSchedule | null;
  rateScheduleOther: string;
}

export interface WaterAccountInfo {
  provider: ConnecticutWaterProvider | null;
  providerOther: string;
  accountNumber: string;
  meterId: string;
}

// === Enhanced Utility Baseline ===
export interface UtilityBaseline {
  // Primary fuel selection
  primaryFuelType: PrimaryFuelType | null;

  // Utility Bill module: unified records (month_start, month_end, fuel_type, usage, cost, peak_demand_kw)
  utilityBillRecords: UtilityBillRecord[];

  // Electric account and data
  electricAccount: ElectricAccountInfo;
  electricity: ElectricUtilityEntry[];

  // Gas/Fuel account and data
  gasAccount: GasAccountInfo;
  gas: GasUtilityEntry[];

  // Water account and data
  waterAccount: WaterAccountInfo;
  water: WaterUtilityEntry[];

  // Calculated metrics (populated by EUI calculator)
  calculatedEUI: number | null;
  electricEUI: number | null;
  fuelEUI: number | null;
  sourceEUI: number | null;
  annualElectricCost: number | null;
  annualFuelCost: number | null;
  annualWaterCost: number | null;
}

export interface BuildingMetadata {
  propertyDetails: PropertyDetails;
  dimensions: Dimensions;
  occupancyPatterns: OccupancyPatterns;
  // utilityBaseline moved to top-level AuditData
}

// === Building Envelope ===
export type InsulationType =
  | "fiberglass"
  | "spray_foam"
  | "cellulose"
  | "rigid_foam"
  | "none"
  | "unknown";

export type ExteriorMaterial =
  | "brick"
  | "metal"
  | "stucco"
  | "wood"
  | "concrete"
  | "other";

export interface WallsAndRoof {
  wallInsulationType: InsulationType | null;
  wallRValue: number | null;
  exteriorWallMaterial: ExteriorMaterial | null;
  roofInsulationType: InsulationType | null;
  roofRValue: number | null;
  /** Estimated wall area (sq ft) for envelope savings calculation */
  estimatedWallAreaSqFt: number | null;
  /** Estimated roof area (sq ft) for envelope savings calculation */
  estimatedRoofAreaSqFt: number | null;
  /** Target/recommended wall R-value for insulation savings */
  targetWallRValue: number | null;
  /** Target/recommended roof R-value for insulation savings */
  targetRoofRValue: number | null;
}

export type WindowPaneType = "single" | "double" | "triple";
export type FrameMaterial = "aluminum" | "wood" | "vinyl" | "fiberglass";
export type ConditionRating = "good" | "fair" | "poor" | "none";

export interface WindowsAndDoors {
  windowPaneType: WindowPaneType | null;
  frameMaterial: FrameMaterial | null;
  weatherStrippingCondition: ConditionRating | null;
  approximateWindowCount: number | null;
  approximateDoorCount: number | null;
}

export type GapSeverity = "none" | "minor" | "moderate" | "severe";
export type AirLeakageAssessment = "tight" | "average" | "leaky" | "not_tested";

export interface Infiltration {
  visibleGapsCracks: GapSeverity | null;
  draftyAreasNoted: string;
  blowerDoorTestResult: number | null;
  airLeakageAssessment: AirLeakageAssessment | null;
  /** Target CFM50 after air sealing for infiltration savings calculation */
  targetBlowerDoorCfm50: number | null;
}

export interface BuildingEnvelope {
  wallsAndRoof: WallsAndRoof;
  windowsAndDoors: WindowsAndDoors;
  infiltration: Infiltration;
}

// === HVAC Systems ===
export type HVACEquipmentType =
  | "boiler"
  | "chiller"
  | "rtu"
  | "split_system"
  | "heat_pump"
  | "furnace"
  | "other";

export type CapacityUnit = "tons" | "btu" | "kw";

export interface HVACEquipment {
  id: string;
  equipmentType: HVACEquipmentType | null;
  manufacturer: string;
  modelNumber: string;
  serialNumber: string;
  ageYearInstalled: number | null;
  capacity: number | null;
  capacityUnit: CapacityUnit | null;
  photos: string[]; // Array of AuditPhoto IDs
}

export interface EfficiencyRatings {
  seerRating: number | null;
  afueRating: number | null;
  copRating: number | null;
  eerRating: number | null;
}

export type FanSchedule = "auto" | "continuous" | "scheduled";

export interface OperationalSettings {
  heatingSetpoint: number | null;
  coolingSetpoint: number | null;
  fanSchedule: FanSchedule | null;
  economizerPresent: boolean | null;
  economizerFunctional: boolean | null;
}

export type FilterCondition = "clean" | "dirty" | "very_dirty" | "missing";
export type CoilCondition = "clean" | "dirty" | "damaged" | "not_inspected";
export type DuctCondition = "good" | "damaged" | "missing" | "na";

export interface MaintenanceCondition {
  filterCondition: FilterCondition | null;
  lastFilterChange: string;
  coilCondition: CoilCondition | null;
  ductInsulationCondition: DuctCondition | null;
  generalMaintenanceNotes: string;
}

export interface HVACSystems {
  equipmentInventory: HVACEquipment[];
  efficiencyRatings: EfficiencyRatings;
  operationalSettings: OperationalSettings;
  maintenanceCondition: MaintenanceCondition;
}

// === Lighting Systems ===
export type BulbType =
  | "led"
  | "t8_fluorescent"
  | "t12_fluorescent"
  | "cfl"
  | "incandescent"
  | "metal_halide"
  | "other";

export interface LightingZone {
  id: string;
  zoneName: string;
  bulbType: BulbType | null;
  wattagePerFixture: number | null;
  fixtureCount: number | null;
  totalZoneWattage: number | null;
  photos: string[]; // Array of AuditPhoto IDs
}

export type LightingControlType =
  | "manual_switches"
  | "occupancy_sensors"
  | "daylight_harvesting"
  | "timers"
  | "dimming"
  | "bas_controlled";

export type OccupancySensorType = "pir" | "ultrasonic" | "dual_tech" | "na";
export type DaylightSensorType = "photocell" | "integrated" | "na";

export interface LightingControls {
  controlTypes: LightingControlType[];
  occupancySensorType: OccupancySensorType | null;
  daylightSensorType: DaylightSensorType | null;
}

export interface LightingVisualAssessment {
  overLitAreasObserved: boolean | null;
  overLitAreasDescription: string;
  lightsOnInUnoccupiedSpaces: boolean | null;
  notes: string;
}

export interface LightingSystems {
  zones: LightingZone[];
  controls: LightingControls;
  visualAssessment: LightingVisualAssessment;
}

// === Plug & Process Loads ===
export type PowerManagementStatus = "yes_all" | "yes_some" | "no" | "unknown";

export interface OfficeEquipment {
  computerCount: number | null;
  monitorCount: number | null;
  printerCopierCount: number | null;
  powerManagementEnabled: PowerManagementStatus | null;
}

export type VendingMiserStatus = "yes" | "no" | "some";

export interface Appliances {
  vendingMachineCount: number | null;
  vendingMachinesHaveMisers: VendingMiserStatus | null;
  breakroomRefrigeratorCount: number | null;
  waterCoolerCount: number | null;
  otherAppliances: string;
}

export type ServerRoomCooling = "dedicated_ac" | "building_hvac" | "none" | "na";

export interface SpecialtyEquipment {
  serverRoomPresent: boolean | null;
  serverRoomCooling: ServerRoomCooling | null;
  industrialMotorsPresent: boolean | null;
  motorInventory: string;
  commercialKitchenEquipment: string;
  otherSpecialtyLoads: string;
}

export interface PlugLoads {
  officeEquipment: OfficeEquipment;
  appliances: Appliances;
  specialtyEquipment: SpecialtyEquipment;
}

// === Domestic Hot Water ===
export type WaterHeaterType =
  | "tank_electric"
  | "tank_gas"
  | "tankless_electric"
  | "tankless_gas"
  | "heat_pump"
  | "boiler"
  | "solar";

export interface HeaterDetails {
  heaterType: WaterHeaterType | null;
  tankCapacity: number | null;
  ageYearInstalled: number | null;
  efficiencyRating: number | null;
  manufacturerModel: string;
}

export interface DHWSetpoints {
  currentTemperatureSetting: number | null;
  recommendedSettingMet: boolean | null;
}

export type PipeInsulation = "fully_insulated" | "partially_insulated" | "not_insulated" | "unknown";
export type RecirculatingPumpControl = "timer" | "demand" | "continuous" | "na";

export interface DHWDistribution {
  hotWaterPipeInsulation: PipeInsulation | null;
  recirculatingPumpPresent: boolean | null;
  recirculatingPumpControlled: RecirculatingPumpControl | null;
}

export interface DomesticHotWater {
  heaterDetails: HeaterDetails;
  setpoints: DHWSetpoints;
  distribution: DHWDistribution;
}

// === Concerns ===
export interface ConcernEntry {
  id: string;
  summary: string;
  detail: string;
}

export interface Concerns {
  entries: ConcernEntry[];
}

// === Controls & Automation ===
export type ControlSystemType =
  | "manual_only"
  | "programmable_thermostats"
  | "basic_bas"
  | "advanced_bas"
  | "smart_building";

export interface SystemType {
  controlSystem: ControlSystemType | null;
  basManufacturer: string;
  systemAge: number | null;
}

export interface Sequencing {
  simultaneousHeatingCoolingObserved: boolean | null;
  zoneConflictsNoted: string;
}

export type CalibrationStatus = "yes" | "no" | "unknown";

export interface Sensors {
  co2SensorsPresent: boolean | null;
  co2SensorsCalibrated: CalibrationStatus | null;
  outsideAirTempSensorPresent: boolean | null;
  oatSensorCalibrated: CalibrationStatus | null;
  otherSensors: string;
}

export interface ControlsAutomation {
  systemType: SystemType;
  sequencing: Sequencing;
  sensors: Sensors;
}

// === Main Audit Data ===
export interface AuditData {
  jobId: string;
  lastUpdated: Date;
  buildingMetadata: BuildingMetadata;
  utilityBaseline: UtilityBaseline;  // Moved from buildingMetadata to top-level
  buildingEnvelope: BuildingEnvelope;
  hvacSystems: HVACSystems;
  lightingSystems: LightingSystems;
  plugLoads: PlugLoads;
  domesticHotWater: DomesticHotWater;
  controlsAutomation: ControlsAutomation;
  concerns: Concerns;
  media: ModuleMedia; // Photo storage for all modules
}

// === Section Metadata ===
export type AuditSection =
  | "buildingMetadata"
  | "utilityBaseline"
  | "buildingEnvelope"
  | "hvacSystems"
  | "lightingSystems"
  | "plugLoads"
  | "domesticHotWater"
  | "controlsAutomation"
  | "concerns";

export interface SectionConfig {
  id: AuditSection;
  label: string;
  description: string;
  icon: string;
}

export const AUDIT_SECTIONS: SectionConfig[] = [
  {
    id: "buildingMetadata",
    label: "Building Metadata",
    description: "Property details, dimensions, and occupancy patterns",
    icon: "building-2",
  },
  {
    id: "utilityBaseline",
    label: "Utility Bills",
    description: "Historical electricity, gas, and water usage",
    icon: "receipt",
  },
  {
    id: "buildingEnvelope",
    label: "Building Envelope",
    description: "Walls, roof, windows, doors, and infiltration",
    icon: "layers",
  },
  {
    id: "hvacSystems",
    label: "HVAC Systems",
    description: "Heating, cooling, and ventilation equipment",
    icon: "thermometer",
  },
  {
    id: "lightingSystems",
    label: "Lighting Systems",
    description: "Fixtures, controls, and visual assessment",
    icon: "lightbulb",
  },
  {
    id: "plugLoads",
    label: "Plug & Process Loads",
    description: "Office equipment, appliances, and specialty loads",
    icon: "plug",
  },
  {
    id: "domesticHotWater",
    label: "Domestic Hot Water",
    description: "Water heater details and distribution",
    icon: "droplet",
  },
  {
    id: "controlsAutomation",
    label: "Controls & Automation",
    description: "BAS, sensors, and control sequences",
    icon: "settings-2",
  },
  {
    id: "concerns",
    label: "Concerns",
    description: "Site-specific concerns and observations",
    icon: "alert-circle",
  },
];

// === Helper Functions ===
export function createEmptyDailySchedule(): DailySchedule[] {
  const days: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  return days.map((day) => ({
    day,
    isOpen: day !== "saturday" && day !== "sunday", // Default weekdays open
    openTime: day !== "saturday" && day !== "sunday" ? "08:00" : null,
    closeTime: day !== "saturday" && day !== "sunday" ? "18:00" : null,
  }));
}

export function createEmptyOperationalProfile(): OperationalProfile {
  return {
    usePsdDefaults: true, // Default to using PSD values
    annualOperatingHours: null,
    summerCoincidenceFactor: null,
    winterCoincidenceFactor: null,
  };
}

// Mapping for EUI benchmarks (PrimaryUseType -> OccupancyType)
export function mapPrimaryUseToOccupancy(useType: PrimaryUseType | null): OccupancyType | null {
  if (!useType) return null;
  const mapping: Record<PrimaryUseType, OccupancyType> = {
    small_office: "office",
    large_office: "office",
    retail: "retail",
    grocery: "retail",
    restaurant: "restaurant",
    warehouse: "warehouse",
    hotel_motel: "mixed_use",
    multifamily: "mixed_use",
    automotive: "other",
    industrial: "warehouse",
    manufacturing: "warehouse",
    medical_hospital: "other",
    other: "other",
    religious_convention: "other",
    school: "other",
    university_college: "other",
  };
  return mapping[useType];
}

export function createEmptyAuditData(jobId: string): AuditData {
  return {
    jobId,
    lastUpdated: new Date(),
    buildingMetadata: {
      propertyDetails: {
        buildingName: "",
        address: "",
        yearBuilt: null,
        occupancyType: null,
        primaryUseType: null,
      },
      dimensions: {
        totalGrossSqFt: null,
        netLeasableArea: null,
        numberOfFloors: null,
      },
      occupancyPatterns: {
        weeklyOperatingHours: "",
        averageHeadcount: null,
        schedule: createEmptyDailySchedule(),
        peakOccupancy: null,
        occupancyDensity: null,
        seasonalVariation: null,
        seasonalNotes: "",
        operationalProfile: createEmptyOperationalProfile(),
      },
    },
    utilityBaseline: {
      primaryFuelType: null,
      utilityBillRecords: [],
      electricAccount: createEmptyElectricAccountInfo(),
      electricity: [],
      gasAccount: createEmptyGasAccountInfo(),
      gas: [],
      waterAccount: createEmptyWaterAccountInfo(),
      water: [],
      calculatedEUI: null,
      electricEUI: null,
      fuelEUI: null,
      sourceEUI: null,
      annualElectricCost: null,
      annualFuelCost: null,
      annualWaterCost: null,
    },
    buildingEnvelope: {
      wallsAndRoof: {
        wallInsulationType: null,
        wallRValue: null,
        exteriorWallMaterial: null,
        roofInsulationType: null,
        roofRValue: null,
        estimatedWallAreaSqFt: null,
        estimatedRoofAreaSqFt: null,
        targetWallRValue: null,
        targetRoofRValue: null,
      },
      windowsAndDoors: {
        windowPaneType: null,
        frameMaterial: null,
        weatherStrippingCondition: null,
        approximateWindowCount: null,
        approximateDoorCount: null,
      },
      infiltration: {
        visibleGapsCracks: null,
        draftyAreasNoted: "",
        blowerDoorTestResult: null,
        airLeakageAssessment: null,
        targetBlowerDoorCfm50: null,
      },
    },
    hvacSystems: {
      equipmentInventory: [],
      efficiencyRatings: {
        seerRating: null,
        afueRating: null,
        copRating: null,
        eerRating: null,
      },
      operationalSettings: {
        heatingSetpoint: null,
        coolingSetpoint: null,
        fanSchedule: null,
        economizerPresent: null,
        economizerFunctional: null,
      },
      maintenanceCondition: {
        filterCondition: null,
        lastFilterChange: "",
        coilCondition: null,
        ductInsulationCondition: null,
        generalMaintenanceNotes: "",
      },
    },
    lightingSystems: {
      zones: [],
      controls: {
        controlTypes: [],
        occupancySensorType: null,
        daylightSensorType: null,
      },
      visualAssessment: {
        overLitAreasObserved: null,
        overLitAreasDescription: "",
        lightsOnInUnoccupiedSpaces: null,
        notes: "",
      },
    },
    plugLoads: {
      officeEquipment: {
        computerCount: null,
        monitorCount: null,
        printerCopierCount: null,
        powerManagementEnabled: null,
      },
      appliances: {
        vendingMachineCount: null,
        vendingMachinesHaveMisers: null,
        breakroomRefrigeratorCount: null,
        waterCoolerCount: null,
        otherAppliances: "",
      },
      specialtyEquipment: {
        serverRoomPresent: null,
        serverRoomCooling: null,
        industrialMotorsPresent: null,
        motorInventory: "",
        commercialKitchenEquipment: "",
        otherSpecialtyLoads: "",
      },
    },
    domesticHotWater: {
      heaterDetails: {
        heaterType: null,
        tankCapacity: null,
        ageYearInstalled: null,
        efficiencyRating: null,
        manufacturerModel: "",
      },
      setpoints: {
        currentTemperatureSetting: null,
        recommendedSettingMet: null,
      },
      distribution: {
        hotWaterPipeInsulation: null,
        recirculatingPumpPresent: null,
        recirculatingPumpControlled: null,
      },
    },
    controlsAutomation: {
      systemType: {
        controlSystem: null,
        basManufacturer: "",
        systemAge: null,
      },
      sequencing: {
        simultaneousHeatingCoolingObserved: null,
        zoneConflictsNoted: "",
      },
      sensors: {
        co2SensorsPresent: null,
        co2SensorsCalibrated: null,
        outsideAirTempSensorPresent: null,
        oatSensorCalibrated: null,
        otherSensors: "",
      },
    },
    concerns: {
      entries: [],
    },
    media: {
      photos: [],
    },
  };
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function createEmptyHVACEquipment(): HVACEquipment {
  return {
    id: generateId(),
    equipmentType: null,
    manufacturer: "",
    modelNumber: "",
    serialNumber: "",
    ageYearInstalled: null,
    capacity: null,
    capacityUnit: null,
    photos: [],
  };
}

export function createEmptyLightingZone(): LightingZone {
  return {
    id: generateId(),
    zoneName: "",
    bulbType: null,
    wattagePerFixture: null,
    fixtureCount: null,
    totalZoneWattage: null,
    photos: [],
  };
}

export function createEmptyConcernEntry(): ConcernEntry {
  return {
    id: generateId(),
    summary: "",
    detail: "",
  };
}

export function createEmptyRefineData(): RefineData {
  return {
    recommendedMeasures: [],
    declinedMeasures: [],
    notes: [],
  };
}

export function createEmptyMeasure(): Measure {
  return {
    id: generateId(),
    category: "",
    name: "",
    description: "",
    estimatedCost: null,
    estimatedSavings: null,
    photos: [],
    notes: "",
    baseValue: "",
    improvedValue: "",
  };
}

export function createEmptyUtilityEntry(): UtilityEntry {
  return {
    month: "",
    year: new Date().getFullYear(),
    usage: null,
    cost: null,
  };
}

// === Enhanced Utility Entry Creators ===
export function createEmptyElectricUtilityEntry(month?: string, year?: number): ElectricUtilityEntry {
  return {
    id: generateId(),
    month: month || "",
    year: year || new Date().getFullYear(),
    usage: null,
    cost: null,
    peakDemand: null,
    powerFactor: null,
    billingDays: null,
  };
}

export function createEmptyGasUtilityEntry(month?: string, year?: number): GasUtilityEntry {
  return {
    id: generateId(),
    month: month || "",
    year: year || new Date().getFullYear(),
    usage: null,
    cost: null,
    usageUnit: "therms",
    billingDays: null,
  };
}

export function createEmptyWaterUtilityEntry(month?: string, year?: number): WaterUtilityEntry {
  return {
    id: generateId(),
    month: month || "",
    year: year || new Date().getFullYear(),
    usage: null,
    cost: null,
    usageUnit: "gallons",
    billingDays: null,
  };
}

export function createEmptyUtilityBillRecord(
  monthStart?: string,
  monthEnd?: string,
  fuelType: UtilityBillFuelType = "electric"
): UtilityBillRecord {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const toISO = (d: Date) => d.toISOString().slice(0, 10);
  return {
    id: generateId(),
    month_start: monthStart ?? toISO(firstDay),
    month_end: monthEnd ?? toISO(lastDay),
    fuel_type: fuelType,
    usage: null,
    cost: null,
    demand_kw: null,
  };
}

/** Create 12 months of utility bill records (one per month) for a given fuel type. */
export function createTwelveMonthsUtilityBillRecords(
  fuelType: UtilityBillFuelType = "electric",
  endMonth?: number,
  endYear?: number
): UtilityBillRecord[] {
  const now = new Date();
  const sMonth = endMonth ?? now.getMonth();
  const sYear = endYear ?? now.getFullYear();
  const records: UtilityBillRecord[] = [];
  for (let i = 11; i >= 0; i--) {
    let m = sMonth - i;
    let y = sYear;
    if (m < 0) {
      m += 12;
      y -= 1;
    }
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);
    records.push(
      createEmptyUtilityBillRecord(
        first.toISOString().slice(0, 10),
        last.toISOString().slice(0, 10),
        fuelType
      )
    );
  }
  return records;
}

export function createEmptyElectricAccountInfo(): ElectricAccountInfo {
  return {
    provider: null,
    providerOther: "",
    accountNumber: "",
    meterId: "",
    rateSchedule: null,
    rateScheduleOther: "",
  };
}

export function createEmptyGasAccountInfo(): GasAccountInfo {
  return {
    provider: null,
    providerOther: "",
    accountNumber: "",
    meterId: "",
    rateSchedule: null,
    rateScheduleOther: "",
  };
}

export function createEmptyWaterAccountInfo(): WaterAccountInfo {
  return {
    provider: null,
    providerOther: "",
    accountNumber: "",
    meterId: "",
  };
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function createTwelveMonthsOfElectricEntries(startMonth?: number, startYear?: number): ElectricUtilityEntry[] {
  const now = new Date();
  const sMonth = startMonth ?? now.getMonth(); // 0-indexed, current month
  const sYear = startYear ?? now.getFullYear();

  const entries: ElectricUtilityEntry[] = [];

  // Create 12 months going backwards from start month
  for (let i = 11; i >= 0; i--) {
    let monthIndex = sMonth - i;
    let year = sYear;
    if (monthIndex < 0) {
      monthIndex += 12;
      year -= 1;
    }
    entries.push(createEmptyElectricUtilityEntry(MONTHS[monthIndex], year));
  }

  return entries;
}

export function createTwelveMonthsOfGasEntries(startMonth?: number, startYear?: number): GasUtilityEntry[] {
  const now = new Date();
  const sMonth = startMonth ?? now.getMonth();
  const sYear = startYear ?? now.getFullYear();

  const entries: GasUtilityEntry[] = [];

  for (let i = 11; i >= 0; i--) {
    let monthIndex = sMonth - i;
    let year = sYear;
    if (monthIndex < 0) {
      monthIndex += 12;
      year -= 1;
    }
    entries.push(createEmptyGasUtilityEntry(MONTHS[monthIndex], year));
  }

  return entries;
}

export function createTwelveMonthsOfWaterEntries(startMonth?: number, startYear?: number): WaterUtilityEntry[] {
  const now = new Date();
  const sMonth = startMonth ?? now.getMonth();
  const sYear = startYear ?? now.getFullYear();

  const entries: WaterUtilityEntry[] = [];

  for (let i = 11; i >= 0; i--) {
    let monthIndex = sMonth - i;
    let year = sYear;
    if (monthIndex < 0) {
      monthIndex += 12;
      year -= 1;
    }
    entries.push(createEmptyWaterUtilityEntry(MONTHS[monthIndex], year));
  }

  return entries;
}
