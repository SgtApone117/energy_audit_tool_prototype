import type { JobStage } from "./job-stages";
import type { AuditData } from "./audit-types";
import { generateId } from "./audit-types";

export interface Job {
  id: string;
  businessName: string;
  stage: JobStage;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  estimatedValue: number;
  createdAt: Date;
  updatedAt: Date;
  address: string;
  notes: string;
  businessType: string;
}

// Helper to create dates relative to now
function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

export const SAMPLE_JOBS: Job[] = [
  {
    id: "job_1",
    businessName: "Sunrise Business Center",
    stage: "scheduled",
    contactName: "Tom Wilson",
    contactEmail: "tom@sunrisebusiness.com",
    contactPhone: "(555) 123-4567",
    estimatedValue: 12000,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(1),
    address: "123 Commerce Drive, Hartford, CT 06103",
    notes: "Small office building, 2 floors, ~8,500 sqft. High summer electricity bills. Demo audit data pre-filled for testing.",
    businessType: "Professional Services",
  },
  {
    id: "job_2",
    businessName: "Downtown Dental",
    stage: "lead",
    contactName: "Dr. Sarah Chen",
    contactEmail: "schen@downtowndental.com",
    contactPhone: "(555) 234-5678",
    estimatedValue: 15000,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(3),
    address: "456 Oak Ave, Suite 200, Portland, OR 97204",
    notes: "Medical office with specialized equipment. Need to assess HVAC load and lighting in treatment rooms.",
    businessType: "Healthcare",
  },
  {
    id: "job_3",
    businessName: "Metro Auto Shop",
    stage: "lead",
    contactName: "Mike Rodriguez",
    contactEmail: "mike@metroauto.com",
    contactPhone: "(555) 345-6789",
    estimatedValue: 22000,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(5),
    address: "789 Industrial Blvd, Portland, OR 97209",
    notes: "Large garage space with multiple bay doors. High electricity usage from compressors and lighting.",
    businessType: "Automotive",
  },
  {
    id: "job_4",
    businessName: "ABC Restaurant",
    stage: "scheduled",
    contactName: "John Smith",
    contactEmail: "john@abcrestaurant.com",
    contactPhone: "(555) 456-7890",
    estimatedValue: 12500,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(3),
    address: "321 Harbor Dr, Portland, OR 97201",
    notes: "Audit scheduled for next Tuesday at 9 AM. Focus on kitchen ventilation and refrigeration systems.",
    businessType: "Restaurant/Food Service",
  },
  {
    id: "job_5",
    businessName: "City Law Offices",
    stage: "scheduled",
    contactName: "Amanda Foster",
    contactEmail: "afoster@citylawpdx.com",
    contactPhone: "(555) 567-8901",
    estimatedValue: 35000,
    createdAt: daysAgo(8),
    updatedAt: daysAgo(1),
    address: "500 Congress St, Floor 12, Portland, OR 97204",
    notes: "Multi-floor office space. Building management approved access. Schedule around court hours.",
    businessType: "Professional Services",
  },
  {
    id: "job_6",
    businessName: "Green Valley Gym",
    stage: "completed",
    contactName: "Chris Taylor",
    contactEmail: "chris@greenvalleygym.com",
    contactPhone: "(555) 678-9012",
    estimatedValue: 28000,
    createdAt: daysAgo(14),
    updatedAt: daysAgo(4),
    address: "1200 Fitness Way, Beaverton, OR 97005",
    notes: "Audit complete. Major opportunities in HVAC optimization and LED retrofit. Report being finalized.",
    businessType: "Recreation/Fitness",
  },
  {
    id: "job_7",
    businessName: "Harbor View Hotel",
    stage: "completed",
    contactName: "Lisa Park",
    contactEmail: "lpark@harborviewhotel.com",
    contactPhone: "(555) 789-0123",
    estimatedValue: 95000,
    createdAt: daysAgo(21),
    updatedAt: daysAgo(7),
    address: "800 Waterfront Ave, Portland, OR 97201",
    notes: "75-room hotel. Comprehensive audit complete. Significant savings potential in water heating and room HVAC controls.",
    businessType: "Hospitality",
  },
  {
    id: "job_8",
    businessName: "Midtown Pharmacy",
    stage: "bid_proposed",
    contactName: "Robert Kim",
    contactEmail: "rkim@midtownrx.com",
    contactPhone: "(555) 890-1234",
    estimatedValue: 18500,
    createdAt: daysAgo(18),
    updatedAt: daysAgo(2),
    address: "655 Central Ave, Portland, OR 97214",
    notes: "Bid sent focusing on refrigeration efficiency and LED lighting. Follow up scheduled for Friday.",
    businessType: "Retail",
  },
  {
    id: "job_9",
    businessName: "Oak Street Cafe",
    stage: "bid_proposed",
    contactName: "Emily Brown",
    contactEmail: "emily@oakstreetcafe.com",
    contactPhone: "(555) 901-2345",
    estimatedValue: 11000,
    createdAt: daysAgo(15),
    updatedAt: daysAgo(5),
    address: "42 Oak St, Portland, OR 97204",
    notes: "Small cafe with high foot traffic. Proposed smart thermostat and lighting controls. Owner reviewing numbers.",
    businessType: "Restaurant/Food Service",
  },
  {
    id: "job_10",
    businessName: "Central Bank Branch",
    stage: "bid_proposed",
    contactName: "James Wilson",
    contactEmail: "jwilson@centralbank.com",
    contactPhone: "(555) 012-3456",
    estimatedValue: 45000,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(3),
    address: "100 Financial Plaza, Portland, OR 97204",
    notes: "Corporate requires sustainability initiatives. Bid includes comprehensive HVAC upgrade and building automation.",
    businessType: "Financial Services",
  },
  {
    id: "job_11",
    businessName: "Lakeside Medical Center",
    stage: "bid_approved",
    contactName: "Dr. Maria Santos",
    contactEmail: "msantos@lakesidemedical.com",
    contactPhone: "(555) 234-5670",
    estimatedValue: 62000,
    createdAt: daysAgo(25),
    updatedAt: daysAgo(1),
    address: "2500 Lake Rd, Lake Oswego, OR 97034",
    notes: "Contract signed! Retrofit work to begin next month. Coordinating with facility manager on scheduling.",
    businessType: "Healthcare",
  },
  {
    id: "job_12",
    businessName: "Riverfront Brewery",
    stage: "in_progress",
    contactName: "Paul Anderson",
    contactEmail: "paul@riverfrontbrew.com",
    contactPhone: "(555) 345-6780",
    estimatedValue: 38000,
    createdAt: daysAgo(45),
    updatedAt: daysAgo(14),
    address: "900 River St, Portland, OR 97201",
    notes: "Phase 1 (lighting) complete. Phase 2 (HVAC) in progress. On track for completion by end of month.",
    businessType: "Manufacturing/Brewery",
  },
];

export function getJobsByStage(stage: JobStage): Job[] {
  return SAMPLE_JOBS.filter((job) => job.stage === stage);
}

export function getJobCountByStage(): Record<JobStage, number> {
  const counts: Record<string, number> = {};
  for (const job of SAMPLE_JOBS) {
    counts[job.stage] = (counts[job.stage] || 0) + 1;
  }
  return counts as Record<JobStage, number>;
}

export function searchJobs(query: string): Job[] {
  const lowercaseQuery = query.toLowerCase();
  return SAMPLE_JOBS.filter(
    (job) =>
      job.businessName.toLowerCase().includes(lowercaseQuery) ||
      job.contactName.toLowerCase().includes(lowercaseQuery) ||
      job.address.toLowerCase().includes(lowercaseQuery) ||
      job.businessType.toLowerCase().includes(lowercaseQuery)
  );
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return "1 week ago";
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 60) return "1 month ago";
  return `${Math.floor(diffDays / 30)} months ago`;
}

// === Demo Audit Data for Testing ===
// Pre-filled audit data for job_1 (Small Office - Sunrise Business Center)

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

/**
 * Creates demo audit data for testing purposes.
 * Based on a realistic small office building in Hartford, CT.
 */
export function createDemoAuditData(jobId: string): AuditData {
  // Generate consistent IDs for equipment
  const hvacId1 = generateId();
  const hvacId2 = generateId();
  const lightingZone1Id = generateId();
  const lightingZone2Id = generateId();
  const lightingZone3Id = generateId();

  // Calculate dates for 12 months of utility data
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // Helper to get month/year going back N months
  const getMonthYear = (monthsAgo: number) => {
    let m = currentMonth - monthsAgo;
    let y = currentYear;
    while (m < 0) {
      m += 12;
      y -= 1;
    }
    return { month: MONTHS[m], year: y };
  };

  // Electric usage pattern (kWh): Higher in summer (A/C), lower in spring/fall
  // Base ~3500, summer peak ~5500
  const electricUsagePattern = [
    4200, 3800, 3600, 3500, 4000, 4800, 5400, 5500, 5200, 4200, 3800, 4000
  ];

  // Gas usage pattern (therms): Higher in winter (heating), minimal in summer
  // Winter peak ~150, summer low ~50
  const gasUsagePattern = [
    140, 130, 100, 70, 55, 50, 50, 50, 55, 80, 110, 145
  ];

  // Create 12 months of electric entries
  const electricEntries = electricUsagePattern.map((baseUsage, i) => {
    const { month, year } = getMonthYear(11 - i);
    // Add some realistic variation (+/- 5%)
    const variation = 1 + (Math.random() * 0.1 - 0.05);
    const usage = Math.round(baseUsage * variation);
    // Rough cost estimate: $0.18/kWh average
    const cost = Math.round(usage * 0.18 * 100) / 100;
    return {
      id: generateId(),
      month,
      year,
      usage,
      cost,
      peakDemand: Math.round(usage / 200), // Rough peak demand estimate
      powerFactor: 0.92,
      billingDays: 30 + Math.floor(Math.random() * 3) - 1,
    };
  });

  // Create 12 months of gas entries
  const gasEntries = gasUsagePattern.map((baseUsage, i) => {
    const { month, year } = getMonthYear(11 - i);
    const variation = 1 + (Math.random() * 0.1 - 0.05);
    const usage = Math.round(baseUsage * variation);
    // Rough cost estimate: $1.20/therm average
    const cost = Math.round(usage * 1.2 * 100) / 100;
    return {
      id: generateId(),
      month,
      year,
      usage,
      cost,
      usageUnit: "therms" as const,
      billingDays: 30 + Math.floor(Math.random() * 3) - 1,
    };
  });

  return {
    jobId,
    lastUpdated: new Date(),

    // Building Metadata - Small Office
    buildingMetadata: {
      propertyDetails: {
        buildingName: "Sunrise Business Center",
        address: "123 Commerce Drive, Hartford, CT 06103",
        yearBuilt: 2005,
        occupancyType: "office",
        primaryUseType: "small_office",
      },
      dimensions: {
        totalGrossSqFt: 8500,
        netLeasableArea: 7800,
        numberOfFloors: 2,
      },
      occupancyPatterns: {
        weeklyOperatingHours: "Mon-Fri 8am-6pm",
        averageHeadcount: 35,
        schedule: [
          { day: "monday", isOpen: true, openTime: "08:00", closeTime: "18:00" },
          { day: "tuesday", isOpen: true, openTime: "08:00", closeTime: "18:00" },
          { day: "wednesday", isOpen: true, openTime: "08:00", closeTime: "18:00" },
          { day: "thursday", isOpen: true, openTime: "08:00", closeTime: "18:00" },
          { day: "friday", isOpen: true, openTime: "08:00", closeTime: "18:00" },
          { day: "saturday", isOpen: false, openTime: null, closeTime: null },
          { day: "sunday", isOpen: false, openTime: null, closeTime: null },
        ],
        peakOccupancy: 40,
        occupancyDensity: 243, // 8500 / 35
        seasonalVariation: "mild",
        seasonalNotes: "Slightly reduced occupancy during summer vacation months",
        operationalProfile: {
          usePsdDefaults: true,
          annualOperatingHours: 2600, // ~50 hrs/week x 52 weeks
          summerCoincidenceFactor: null,
          winterCoincidenceFactor: null,
        },
      },
    },

    // Utility Baseline
    utilityBaseline: {
      primaryFuelType: "natural_gas",
      utilityBillRecords: [],

      // Electric account info
      electricAccount: {
        provider: "eversource",
        providerOther: "",
        accountNumber: "5551234567",
        meterId: "E-78901234",
        rateSchedule: "rate_30",
        rateScheduleOther: "",
      },
      electricity: electricEntries,

      // Gas account info
      gasAccount: {
        provider: "southern_ct_gas",
        providerOther: "",
        accountNumber: "GAS-9876543",
        meterId: "G-12345678",
        rateSchedule: "small_commercial",
        rateScheduleOther: "",
      },
      gas: gasEntries,

      // Water (not filled for demo)
      waterAccount: {
        provider: null,
        providerOther: "",
        accountNumber: "",
        meterId: "",
      },
      water: [],

      // Calculated metrics (would be computed by EUI calculator)
      calculatedEUI: 78.5,
      electricEUI: 52.3,
      fuelEUI: 26.2,
      sourceEUI: 145.8,
      annualElectricCost: 9200,
      annualFuelCost: 1250,
      annualWaterCost: null,
    },

    // Building Envelope
    buildingEnvelope: {
      wallsAndRoof: {
        wallInsulationType: "fiberglass",
        wallRValue: 13,
        exteriorWallMaterial: "brick",
        roofInsulationType: "rigid_foam",
        roofRValue: 30,
        estimatedWallAreaSqFt: 4800,
        estimatedRoofAreaSqFt: 4250,
        targetWallRValue: 19,
        targetRoofRValue: 38,
      },
      windowsAndDoors: {
        windowPaneType: "double",
        frameMaterial: "aluminum",
        weatherStrippingCondition: "fair",
        approximateWindowCount: 32,
        approximateDoorCount: 4,
      },
      infiltration: {
        visibleGapsCracks: "minor",
        draftyAreasNoted: "Some drafts noted around entrance doors",
        blowerDoorTestResult: null,
        airLeakageAssessment: "average",
        targetBlowerDoorCfm50: null,
      },
    },

    // HVAC Systems - 2 units
    hvacSystems: {
      equipmentInventory: [
        {
          id: hvacId1,
          equipmentType: "rtu",
          manufacturer: "Carrier",
          modelNumber: "48TM016",
          serialNumber: "1215G12345",
          ageYearInstalled: 2015,
          capacity: 5,
          capacityUnit: "tons",
          photos: [],
        },
        {
          id: hvacId2,
          equipmentType: "split_system",
          manufacturer: "Trane",
          modelNumber: "XR15",
          serialNumber: "2318F67890",
          ageYearInstalled: 2018,
          capacity: 2.5,
          capacityUnit: "tons",
          photos: [],
        },
      ],
      efficiencyRatings: {
        seerRating: 14,
        afueRating: 92,
        copRating: null,
        eerRating: 11.5,
      },
      operationalSettings: {
        heatingSetpoint: 70,
        coolingSetpoint: 74,
        fanSchedule: "auto",
        economizerPresent: true,
        economizerFunctional: true,
      },
      maintenanceCondition: {
        filterCondition: "dirty",
        lastFilterChange: "3 months ago",
        coilCondition: "clean",
        ductInsulationCondition: "good",
        generalMaintenanceNotes: "Annual maintenance performed in spring. Filters due for replacement.",
      },
    },

    // Lighting Systems - 3 zones
    lightingSystems: {
      zones: [
        {
          id: lightingZone1Id,
          zoneName: "Main Office Area",
          bulbType: "t8_fluorescent",
          wattagePerFixture: 32,
          fixtureCount: 48,
          totalZoneWattage: 1536,
          photos: [],
        },
        {
          id: lightingZone2Id,
          zoneName: "Conference Rooms",
          bulbType: "led",
          wattagePerFixture: 15,
          fixtureCount: 12,
          totalZoneWattage: 180,
          photos: [],
        },
        {
          id: lightingZone3Id,
          zoneName: "Hallways & Restrooms",
          bulbType: "cfl",
          wattagePerFixture: 23,
          fixtureCount: 16,
          totalZoneWattage: 368,
          photos: [],
        },
      ],
      controls: {
        controlTypes: ["manual_switches", "occupancy_sensors"],
        occupancySensorType: "pir",
        daylightSensorType: null,
      },
      visualAssessment: {
        overLitAreasObserved: false,
        overLitAreasDescription: "",
        lightsOnInUnoccupiedSpaces: true,
        notes: "Lights observed on in conference rooms during unoccupied periods. Consider adding occupancy sensors.",
      },
    },

    // Plug Loads
    plugLoads: {
      officeEquipment: {
        computerCount: 35,
        monitorCount: 42,
        printerCopierCount: 4,
        powerManagementEnabled: "yes_some",
      },
      appliances: {
        vendingMachineCount: 1,
        vendingMachinesHaveMisers: "no",
        breakroomRefrigeratorCount: 2,
        waterCoolerCount: 3,
        otherAppliances: "Microwave, coffee maker, toaster",
      },
      specialtyEquipment: {
        serverRoomPresent: true,
        serverRoomCooling: "dedicated_ac",
        industrialMotorsPresent: false,
        motorInventory: "",
        commercialKitchenEquipment: "",
        otherSpecialtyLoads: "Network equipment rack in server closet",
      },
    },

    // Domestic Hot Water
    domesticHotWater: {
      heaterDetails: {
        heaterType: "tank_gas",
        tankCapacity: 50,
        ageYearInstalled: 2012,
        efficiencyRating: 0.62,
        manufacturerModel: "AO Smith G6-PVT5050NV",
      },
      setpoints: {
        currentTemperatureSetting: 125,
        recommendedSettingMet: false,
      },
      distribution: {
        hotWaterPipeInsulation: "partially_insulated",
        recirculatingPumpPresent: false,
        recirculatingPumpControlled: "na",
      },
    },

    // Controls & Automation
    controlsAutomation: {
      systemType: {
        controlSystem: "programmable_thermostats",
        basManufacturer: "",
        systemAge: null,
      },
      sequencing: {
        simultaneousHeatingCoolingObserved: false,
        zoneConflictsNoted: "",
      },
      sensors: {
        co2SensorsPresent: false,
        co2SensorsCalibrated: null,
        outsideAirTempSensorPresent: true,
        oatSensorCalibrated: "unknown",
        otherSensors: "",
      },
    },

    // Concerns
    concerns: {
      entries: [
        {
          id: generateId(),
          summary: "High summer electricity bills",
          detail: "Owner reports electricity costs spike significantly in July and August. May indicate undersized or inefficient cooling equipment.",
        },
        {
          id: generateId(),
          summary: "Aging water heater",
          detail: "Gas water heater is 13 years old with relatively low efficiency. Consider replacement with high-efficiency unit.",
        },
      ],
    },

    // Media (empty - photos can be added during testing)
    media: {
      photos: [],
    },
  };
}

// Export the demo data constant for job_1
export const DEMO_AUDIT_DATA = createDemoAuditData("job_1");
