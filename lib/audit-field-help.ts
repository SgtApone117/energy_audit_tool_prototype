// Field help content for audit forms

export interface FieldHelpContent {
  label: string;
  description: string;
  tips?: string[];
  range?: string;
  example?: string;
}

export const FIELD_HELP: Record<string, FieldHelpContent> = {
  // === Building Metadata - Property Details ===
  "buildingMetadata.propertyDetails.buildingName": {
    label: "Building Name",
    description: "The official or commonly used name of the building being audited.",
    tips: [
      "Use the name that appears on signage or lease documents",
      "If no official name exists, use the primary tenant or address",
    ],
    example: "Sunrise Office Park Building A",
  },
  "buildingMetadata.propertyDetails.address": {
    label: "Address",
    description: "The complete street address of the property including suite or unit number if applicable.",
    tips: [
      "Include city, state, and ZIP code",
      "Verify address matches utility account records",
    ],
    example: "123 Main Street, Suite 200, Portland, OR 97201",
  },
  "buildingMetadata.propertyDetails.yearBuilt": {
    label: "Year Built",
    description: "The year the building was originally constructed.",
    tips: [
      "Check property records or building permits",
      "Major renovations should be noted separately",
    ],
    range: "1900-2024",
  },
  "buildingMetadata.propertyDetails.occupancyType": {
    label: "Occupancy Type",
    description: "The primary use classification of the building.",
    tips: [
      "Select the dominant use if building has multiple uses",
      "Choose 'Mixed-use' only if no single use exceeds 60%",
    ],
  },

  // === Building Metadata - Dimensions ===
  "buildingMetadata.dimensions.totalGrossSqFt": {
    label: "Total Gross Square Footage",
    description: "The total floor area of the building measured from the exterior walls, including all floors.",
    tips: [
      "Include all conditioned and unconditioned spaces",
      "Measure from outside of exterior walls",
      "Sum all floors including basements and mezzanines",
    ],
    range: "500-1,000,000 ft²",
  },
  "buildingMetadata.dimensions.netLeasableArea": {
    label: "Net Leasable Area",
    description: "The rentable floor area excluding common areas like lobbies, mechanical rooms, and restrooms.",
    tips: [
      "Use lease documentation for accuracy",
      "Should be less than gross square footage",
    ],
    range: "Typically 80-95% of gross area",
  },
  "buildingMetadata.dimensions.numberOfFloors": {
    label: "Number of Floors",
    description: "Total count of floors including basement levels.",
    tips: [
      "Count partial floors (mezzanines) as 0.5",
      "Include underground levels",
    ],
    range: "1-100",
  },

  // === Building Metadata - Occupancy Patterns ===
  "buildingMetadata.occupancyPatterns.weeklyOperatingHours": {
    label: "Weekly Operating Hours",
    description: "The typical hours when the building is occupied and operational.",
    tips: [
      "Include weekend hours if applicable",
      "Note any seasonal variations",
    ],
    example: "Mon-Fri 7am-7pm, Sat 9am-1pm",
  },
  "buildingMetadata.occupancyPatterns.averageHeadcount": {
    label: "Average Headcount",
    description: "The typical number of occupants in the building during normal operating hours.",
    tips: [
      "Include employees, customers, and regular visitors",
      "Use average, not peak occupancy",
    ],
    range: "1-10,000",
  },
  "buildingMetadata.occupancyPatterns.schedule": {
    label: "Weekly Schedule",
    description: "Day-by-day operating schedule showing when the building is open.",
    tips: [
      "Set each day as open or closed",
      "Specify opening and closing times for open days",
      "Use 24-hour format (e.g., 08:00 for 8 AM)",
    ],
    example: "Monday-Friday 08:00-18:00, Saturday 09:00-13:00",
  },
  "buildingMetadata.occupancyPatterns.peakOccupancy": {
    label: "Peak Occupancy",
    description: "The maximum number of occupants during the busiest times.",
    tips: [
      "Usually occurs during meetings, events, or lunch hours",
      "May be significantly higher than average headcount",
      "Important for HVAC sizing and emergency planning",
    ],
    range: "1-10,000",
  },
  "buildingMetadata.occupancyPatterns.occupancyDensity": {
    label: "Occupancy Density",
    description: "Square feet per person, calculated from total area divided by average headcount.",
    tips: [
      "Auto-calculated when square footage and headcount are entered",
      "Typical office: 100-250 sq ft per person",
      "Open plan offices may be 75-125 sq ft per person",
    ],
    range: "50-500 ft²/person",
  },
  "buildingMetadata.occupancyPatterns.seasonalVariation": {
    label: "Seasonal Variation",
    description: "Whether building occupancy varies significantly by season.",
    tips: [
      "None: Consistent occupancy year-round",
      "Mild: Some seasonal fluctuation (±20%)",
      "Significant: Major seasonal changes (±50% or more)",
    ],
  },
  "buildingMetadata.occupancyPatterns.seasonalNotes": {
    label: "Seasonal Notes",
    description: "Details about how and when occupancy varies seasonally.",
    tips: [
      "Note which seasons have higher or lower occupancy",
      "Include any special events or shutdowns",
    ],
    example: "Lower occupancy June-August due to summer break; closed 2 weeks in December",
  },

  // === Utility Baseline ===
  "utilityBaseline.electricity": {
    label: "Electricity Usage",
    description: "Monthly electricity consumption records from utility bills.",
    tips: [
      "Enter 12-24 months of data for best analysis",
      "Include kWh usage and cost per month",
      "Used to calculate EUI and identify usage patterns",
    ],
  },
  "utilityBaseline.gas": {
    label: "Natural Gas Usage",
    description: "Monthly natural gas consumption records.",
    tips: [
      "Enter usage in therms or CCF",
      "Seasonal variation is normal for heating",
      "Note if building uses gas for cooking or other processes",
    ],
  },
  "utilityBaseline.water": {
    label: "Water Usage",
    description: "Monthly water consumption records.",
    tips: [
      "Enter usage in gallons or CCF",
      "Helps identify leaks or inefficiencies",
      "Consider irrigation separately if metered",
    ],
  },
  "utilityBaseline.entry.month": {
    label: "Billing Month",
    description: "The month the utility bill covers.",
    tips: [
      "Use the month shown on the bill",
      "Bills may overlap calendar months",
    ],
  },
  "utilityBaseline.entry.year": {
    label: "Billing Year",
    description: "The year of the utility bill.",
    tips: [
      "Enter the full year (e.g., 2024)",
      "Helps track year-over-year changes",
    ],
  },
  "utilityBaseline.entry.usage": {
    label: "Usage",
    description: "The amount of utility consumed during the billing period.",
    tips: [
      "Electricity: Enter in kWh",
      "Gas: Enter in therms",
      "Water: Enter in gallons",
    ],
  },
  "utilityBaseline.entry.cost": {
    label: "Cost",
    description: "The total cost for the billing period.",
    tips: [
      "Include all charges, taxes, and fees",
      "Useful for calculating cost savings",
    ],
  },
  "utilityBaseline.calculatedEUI": {
    label: "Energy Use Intensity (EUI)",
    description: "A measure of building energy efficiency: total energy divided by floor area.",
    tips: [
      "Auto-calculated when sufficient data is entered",
      "Lower EUI indicates better efficiency",
      "Compare to benchmarks for your building type",
    ],
    range: "20-200 kBtu/ft²/yr typical",
  },

  // === Building Envelope - Walls & Roof ===
  "buildingEnvelope.wallsAndRoof.wallInsulationType": {
    label: "Wall Insulation Type",
    description: "The type of insulation material used in exterior walls.",
    tips: [
      "May require inspection of wall cavities",
      "Check building plans or ask building manager",
      "'Unknown' is acceptable if unable to verify",
    ],
  },
  "buildingEnvelope.wallsAndRoof.wallRValue": {
    label: "Wall R-Value",
    description: "The thermal resistance rating of the wall assembly. Higher values indicate better insulation.",
    tips: [
      "Typical values: R-11 to R-21 for residential walls",
      "Commercial walls may range R-5 to R-30",
      "Calculate or look up based on construction type",
    ],
    range: "R-0 to R-40",
  },
  "buildingEnvelope.wallsAndRoof.exteriorWallMaterial": {
    label: "Exterior Wall Material",
    description: "The primary cladding or finish material on the exterior walls.",
    tips: [
      "Select the dominant material if multiple types exist",
      "Note secondary materials in notes section",
    ],
  },
  "buildingEnvelope.wallsAndRoof.roofInsulationType": {
    label: "Roof Insulation Type",
    description: "The type of insulation material used in the roof assembly.",
    tips: [
      "Flat roofs often have rigid foam insulation",
      "Attics may have blown or batt insulation",
    ],
  },
  "buildingEnvelope.wallsAndRoof.roofRValue": {
    label: "Roof R-Value",
    description: "The thermal resistance rating of the roof assembly.",
    tips: [
      "Code minimum is typically R-25 to R-38 depending on climate zone",
      "Older buildings may have lower values",
    ],
    range: "R-0 to R-60",
  },

  // === Building Envelope - Windows & Doors ===
  "buildingEnvelope.windowsAndDoors.windowPaneType": {
    label: "Window Pane Type",
    description: "The number of glass layers in the windows.",
    tips: [
      "Single pane: One layer, poor insulation",
      "Double pane: Two layers with air gap, standard efficiency",
      "Triple pane: Three layers, high efficiency",
    ],
  },
  "buildingEnvelope.windowsAndDoors.frameMaterial": {
    label: "Frame Material",
    description: "The material used for window frames.",
    tips: [
      "Aluminum: Common in commercial, high conductivity",
      "Vinyl: Good insulator, common in newer buildings",
      "Wood: Traditional, good insulator but high maintenance",
    ],
  },
  "buildingEnvelope.windowsAndDoors.weatherStrippingCondition": {
    label: "Weather-stripping Condition",
    description: "The condition of seals around doors and operable windows.",
    tips: [
      "Check for visible gaps, tears, or compression set",
      "Test doors for rattling or visible daylight around edges",
    ],
  },
  "buildingEnvelope.windowsAndDoors.approximateWindowCount": {
    label: "Approximate Window Count",
    description: "Total number of window units in the building.",
    tips: [
      "Count each operable and fixed window as one unit",
      "Large storefront windows may count as multiple units",
    ],
    range: "1-1000",
  },
  "buildingEnvelope.windowsAndDoors.approximateDoorCount": {
    label: "Approximate Door Count",
    description: "Total number of exterior doors.",
    tips: [
      "Include all doors to outdoors, loading docks, and garage doors",
      "Count double doors as two units",
    ],
    range: "1-50",
  },

  // === Building Envelope - Infiltration ===
  "buildingEnvelope.infiltration.visibleGapsCracks": {
    label: "Visible Gaps/Cracks",
    description: "Assessment of visible air leakage paths in the building envelope.",
    tips: [
      "Check around windows, doors, and penetrations",
      "Look for daylight or feel for drafts",
      "Pay attention to wall-to-ceiling and wall-to-floor joints",
    ],
  },
  "buildingEnvelope.infiltration.draftyAreasNoted": {
    label: "Drafty Areas Noted",
    description: "Description of specific areas where air infiltration is noticeable.",
    tips: [
      "Note location and severity",
      "Describe the type of opening or defect",
    ],
    example: "Significant drafts at main entrance vestibule; gaps around HVAC penetrations in mechanical room",
  },
  "buildingEnvelope.infiltration.blowerDoorTestResult": {
    label: "Blower Door Test Result",
    description: "Air leakage rate measured by depressurization test.",
    tips: [
      "Leave blank if test not performed",
      "Results typically reported at 50 Pascal pressure difference",
      "Lower values indicate tighter building",
    ],
    range: "100-10,000 CFM50",
  },
  "buildingEnvelope.infiltration.airLeakageAssessment": {
    label: "Air Leakage Assessment",
    description: "Overall assessment of building tightness based on observations and/or testing.",
    tips: [
      "Tight: Few visible gaps, no noticeable drafts",
      "Average: Some gaps, occasional drafts",
      "Leaky: Many gaps, constant drafts felt",
    ],
  },

  // === HVAC Systems - Equipment ===
  "hvacSystems.equipment.equipmentType": {
    label: "Equipment Type",
    description: "The type of HVAC equipment unit.",
    tips: [
      "RTU = Rooftop Unit (packaged heating/cooling)",
      "Split-system = Separate indoor and outdoor units",
      "Heat pump = Reversible heating/cooling system",
    ],
  },
  "hvacSystems.equipment.manufacturer": {
    label: "Manufacturer",
    description: "The brand or manufacturer name of the equipment.",
    tips: [
      "Found on equipment nameplate",
      "Common manufacturers: Carrier, Trane, Lennox, York, Daikin",
    ],
    example: "Carrier",
  },
  "hvacSystems.equipment.modelNumber": {
    label: "Model Number",
    description: "The specific model number from the equipment nameplate.",
    tips: [
      "Located on equipment nameplate or data plate",
      "May contain efficiency information in the code",
    ],
    example: "48TM016A-521",
  },
  "hvacSystems.equipment.serialNumber": {
    label: "Serial Number",
    description: "The unique serial number from the equipment nameplate.",
    tips: [
      "Used to verify age and warranty status",
      "May be decoded to determine manufacture date",
    ],
  },
  "hvacSystems.equipment.ageYearInstalled": {
    label: "Age/Year Installed",
    description: "The year the equipment was installed or manufactured.",
    tips: [
      "Check nameplate or decode from serial number",
      "Ask building manager if not visible",
      "Typical equipment lifespan: 15-25 years",
    ],
    range: "1980-2024",
  },
  "hvacSystems.equipment.capacity": {
    label: "Capacity",
    description: "The rated heating or cooling capacity of the unit.",
    tips: [
      "Found on equipment nameplate",
      "Cooling often in tons (1 ton = 12,000 BTU/hr)",
      "Heating often in BTU/hr or kW",
    ],
    range: "Varies by unit type",
  },

  // === HVAC Systems - Efficiency Ratings ===
  "hvacSystems.efficiencyRatings.seerRating": {
    label: "SEER Rating",
    description: "Seasonal Energy Efficiency Ratio - cooling efficiency over a typical season.",
    tips: [
      "Higher is better",
      "Minimum code requirement is typically SEER 14-15",
      "High efficiency units: SEER 18+",
    ],
    range: "8-25",
  },
  "hvacSystems.efficiencyRatings.afueRating": {
    label: "AFUE Rating",
    description: "Annual Fuel Utilization Efficiency - furnace/boiler heating efficiency.",
    tips: [
      "Expressed as percentage",
      "Standard efficiency: 80%",
      "High efficiency condensing: 90-98%",
    ],
    range: "70-98%",
  },
  "hvacSystems.efficiencyRatings.copRating": {
    label: "COP Rating",
    description: "Coefficient of Performance - ratio of heat output to energy input for heat pumps.",
    tips: [
      "COP of 3.0 means 3 units of heat per 1 unit of electricity",
      "Varies with outdoor temperature",
      "Ground source heat pumps: COP 3.5-5.0",
    ],
    range: "1.5-6.0",
  },
  "hvacSystems.efficiencyRatings.eerRating": {
    label: "EER Rating",
    description: "Energy Efficiency Ratio - cooling efficiency at a specific condition (95°F outdoor).",
    tips: [
      "Similar to SEER but measured at peak conditions",
      "EER is typically lower than SEER",
    ],
    range: "8-20",
  },

  // === HVAC Systems - Operational Settings ===
  "hvacSystems.operationalSettings.heatingSetpoint": {
    label: "Heating Setpoint",
    description: "The temperature at which heating turns on.",
    tips: [
      "Occupied setpoint typically 68-72°F",
      "Note if different setpoints for occupied/unoccupied",
    ],
    range: "55-75°F",
  },
  "hvacSystems.operationalSettings.coolingSetpoint": {
    label: "Cooling Setpoint",
    description: "The temperature at which cooling turns on.",
    tips: [
      "Occupied setpoint typically 72-76°F",
      "Wider deadband between heating and cooling saves energy",
    ],
    range: "68-85°F",
  },
  "hvacSystems.operationalSettings.fanSchedule": {
    label: "Fan Schedule",
    description: "How the supply fan operates relative to heating/cooling demand.",
    tips: [
      "Auto: Fan runs only with heating/cooling - most efficient",
      "Continuous: Fan runs constantly - maintains air circulation",
      "Scheduled: Fan follows time schedule",
    ],
  },
  "hvacSystems.operationalSettings.economizerPresent": {
    label: "Economizer Present",
    description: "Whether the unit has an economizer for free cooling with outdoor air.",
    tips: [
      "Common on rooftop units and air handlers",
      "Allows use of cool outdoor air instead of mechanical cooling",
    ],
  },
  "hvacSystems.operationalSettings.economizerFunctional": {
    label: "Economizer Functional",
    description: "Whether the economizer is operating properly.",
    tips: [
      "Check damper operation",
      "Verify outdoor air sensor is calibrated",
      "Common failure mode: stuck dampers",
    ],
  },

  // === HVAC Systems - Maintenance ===
  "hvacSystems.maintenanceCondition.filterCondition": {
    label: "Filter Condition",
    description: "The current state of HVAC air filters.",
    tips: [
      "Dirty filters reduce efficiency and airflow",
      "Note filter type and size if possible",
      "Typical change frequency: 1-3 months",
    ],
  },
  "hvacSystems.maintenanceCondition.lastFilterChange": {
    label: "Last Filter Change",
    description: "Date when filters were last replaced.",
    tips: [
      "Ask maintenance staff or check maintenance log",
      "Enter 'Unknown' if cannot be determined",
    ],
    example: "January 2024",
  },
  "hvacSystems.maintenanceCondition.coilCondition": {
    label: "Coil Condition",
    description: "The condition of evaporator and condenser coils.",
    tips: [
      "Dirty coils reduce heat transfer efficiency",
      "Look for bent fins, debris, corrosion",
      "Indoor coils often need visual inspection",
    ],
  },
  "hvacSystems.maintenanceCondition.ductInsulationCondition": {
    label: "Duct Insulation Condition",
    description: "The condition of insulation on ductwork, especially in unconditioned spaces.",
    tips: [
      "Check attic, mechanical room, and exposed duct runs",
      "Look for damaged, missing, or compressed insulation",
      "Verify vapor barrier is intact",
    ],
  },
  "hvacSystems.maintenanceCondition.generalMaintenanceNotes": {
    label: "General Maintenance Notes",
    description: "Any additional observations about HVAC maintenance or condition.",
    example: "Belt showing wear, condensate drain partially clogged, refrigerant charge appears low based on temperature split",
  },

  // === Lighting Systems ===
  "lightingSystems.zone.zoneName": {
    label: "Zone Name",
    description: "A descriptive name for this lighting zone or area.",
    tips: [
      "Use clear, consistent naming",
      "Match floor plans or room numbers if available",
    ],
    example: "Main Office Area - 2nd Floor",
  },
  "lightingSystems.zone.bulbType": {
    label: "Bulb Type",
    description: "The type of lamp or light source used.",
    tips: [
      "LED: Most efficient, long life",
      "T8: Standard fluorescent, moderate efficiency",
      "T12: Older fluorescent, inefficient",
      "Metal Halide: Common in high-bay applications",
    ],
  },
  "lightingSystems.zone.wattagePerFixture": {
    label: "Wattage per Fixture",
    description: "The power consumption of each fixture in watts.",
    tips: [
      "Include ballast watts for fluorescent",
      "LED wattage is typically much lower than equivalent output",
    ],
    range: "5-500W",
  },
  "lightingSystems.zone.fixtureCount": {
    label: "Fixture Count",
    description: "The number of fixtures in this zone.",
    tips: [
      "Count each fixture unit, not individual lamps",
      "Multi-lamp fixtures count as one fixture",
    ],
    range: "1-1000",
  },
  "lightingSystems.controls.controlTypes": {
    label: "Control Types",
    description: "Methods used to control lighting in this area.",
    tips: [
      "Select all that apply",
      "Occupancy sensors: Turn off lights when unoccupied",
      "Daylight harvesting: Dim lights based on daylight",
      "Timers: Scheduled on/off times",
    ],
  },
  "lightingSystems.visualAssessment.overLitAreasObserved": {
    label: "Over-lit Areas Observed",
    description: "Whether any spaces appear to have more lighting than needed.",
    tips: [
      "Compare to task requirements",
      "Office work typically needs 30-50 foot-candles",
      "Storage may only need 10-20 foot-candles",
    ],
  },
  "lightingSystems.visualAssessment.lightsOnInUnoccupiedSpaces": {
    label: "Lights On in Unoccupied Spaces",
    description: "Whether lights are on in areas with no occupants.",
    tips: [
      "Check during audit if possible",
      "Common in restrooms, conference rooms, storage",
      "Indicates opportunity for occupancy sensors",
    ],
  },

  // === Plug & Process Loads ===
  "plugLoads.officeEquipment.computerCount": {
    label: "Computer Count",
    description: "Total number of desktop computers and workstations.",
    tips: [
      "Include desktops, not laptops",
      "Note if computers are left on overnight",
    ],
    range: "0-500",
  },
  "plugLoads.officeEquipment.powerManagementEnabled": {
    label: "Power Management Enabled",
    description: "Whether computers are configured to sleep or hibernate when idle.",
    tips: [
      "Check a sample of computers for sleep settings",
      "Ask IT department about group policy settings",
    ],
  },
  "plugLoads.appliances.vendingMachineCount": {
    label: "Vending Machine Count",
    description: "Number of refrigerated vending machines.",
    tips: [
      "Each machine uses 300-400 kWh/month",
      "High opportunity for efficiency improvements",
    ],
    range: "0-20",
  },
  "plugLoads.appliances.vendingMachinesHaveMisers": {
    label: "Vending Machines Have Misers",
    description: "Whether vending machines have occupancy-based power controllers.",
    tips: [
      "Vending misers can save 30-50% of vending energy",
      "Check for sensor or controller on machine",
    ],
  },
  "plugLoads.specialtyEquipment.serverRoomPresent": {
    label: "Server Room Present",
    description: "Whether the building has a dedicated server or data room.",
    tips: [
      "Significant energy user if present",
      "Assess cooling and power infrastructure",
    ],
  },
  "plugLoads.specialtyEquipment.serverRoomCooling": {
    label: "Server Room Cooling",
    description: "The type of cooling system for the server room.",
    tips: [
      "Dedicated AC: Separate cooling for server room",
      "Building HVAC: Shared with general building",
      "May indicate efficiency opportunity if undersized",
    ],
  },

  // === Domestic Hot Water ===
  "domesticHotWater.heaterDetails.heaterType": {
    label: "Heater Type",
    description: "The type of water heating system installed.",
    tips: [
      "Tank: Stores heated water, common in smaller buildings",
      "Tankless: Heats on demand, more efficient",
      "Heat pump: Uses refrigeration cycle, very efficient",
    ],
  },
  "domesticHotWater.heaterDetails.tankCapacity": {
    label: "Tank Capacity",
    description: "The storage volume of the water heater tank in gallons.",
    tips: [
      "Found on nameplate",
      "Typical commercial: 40-120 gallons",
      "Enter 0 for tankless systems",
    ],
    range: "0-500 gallons",
  },
  "domesticHotWater.heaterDetails.efficiencyRating": {
    label: "Efficiency Rating",
    description: "The thermal efficiency or energy factor of the water heater.",
    tips: [
      "Gas storage: 0.58-0.70 typical, 0.80+ high efficiency",
      "Electric: 0.90-0.95 typical",
      "Heat pump: 2.0-3.5 (COP)",
    ],
  },
  "domesticHotWater.setpoints.currentTemperatureSetting": {
    label: "Current Temperature Setting",
    description: "The thermostat setpoint for the water heater.",
    tips: [
      "120°F is recommended for safety and efficiency",
      "Higher temps increase standby losses and scald risk",
      "Some commercial applications may require higher temps",
    ],
    range: "100-140°F",
  },
  "domesticHotWater.distribution.hotWaterPipeInsulation": {
    label: "Hot Water Pipe Insulation",
    description: "The coverage of insulation on hot water distribution pipes.",
    tips: [
      "Check accessible pipes in mechanical rooms",
      "Insulation reduces standby losses and delivery time",
      "Minimum R-3 recommended for hot water pipes",
    ],
  },
  "domesticHotWater.distribution.recirculatingPumpPresent": {
    label: "Recirculating Pump Present",
    description: "Whether a pump continuously circulates hot water through the system.",
    tips: [
      "Common in larger buildings for quick hot water delivery",
      "Continuous operation wastes energy",
      "Timer or demand control is more efficient",
    ],
  },

  // === Controls & Automation ===
  "controlsAutomation.systemType.controlSystem": {
    label: "Control System",
    description: "The type of building automation or HVAC control system installed.",
    tips: [
      "Manual: Basic thermostats only",
      "Programmable: Time-based setbacks available",
      "Basic BAS: Central monitoring and control",
      "Advanced BAS: Full DDC with optimization features",
    ],
  },
  "controlsAutomation.systemType.basManufacturer": {
    label: "BAS Manufacturer",
    description: "The manufacturer of the building automation system.",
    tips: [
      "Common systems: Honeywell, Johnson Controls, Siemens, Trane",
      "Note software version if known",
    ],
    example: "Johnson Controls Metasys",
  },
  "controlsAutomation.sequencing.simultaneousHeatingCoolingObserved": {
    label: "Simultaneous Heating/Cooling Observed",
    description: "Whether heating and cooling appear to operate at the same time.",
    tips: [
      "Common issue in multi-zone systems",
      "Look for reheat coils operating while cooling",
      "Major energy waste opportunity",
    ],
  },
  "controlsAutomation.sensors.co2SensorsPresent": {
    label: "CO2 Sensors Present",
    description: "Whether CO2 sensors are installed for demand-controlled ventilation.",
    tips: [
      "Allow reduction of outdoor air when spaces are lightly occupied",
      "Common in conference rooms and variable occupancy spaces",
    ],
  },
  "controlsAutomation.sensors.outsideAirTempSensorPresent": {
    label: "Outside Air Temp Sensor Present",
    description: "Whether an outdoor air temperature sensor is installed.",
    tips: [
      "Required for economizer operation",
      "Used for outdoor air reset strategies",
      "Check for proper location (shaded, north side)",
    ],
  },

  // === Concerns ===
  "concerns.entries.summary": {
    label: "Concern Summary",
    description: "A brief summary of the concern or issue observed.",
    tips: [
      "Keep it concise - one sentence",
      "Focus on the core issue",
    ],
    example: "HVAC unit appears oversized for the space",
  },
  "concerns.entries.detail": {
    label: "Concern Detail",
    description: "Detailed explanation of the concern including observations and recommendations.",
    tips: [
      "Describe what you observed",
      "Explain potential impact",
      "Suggest follow-up actions if applicable",
    ],
    example: "RTU-1 is rated at 10 tons but serves only 2,000 sq ft. This leads to short-cycling...",
  },
};

// Helper to get field help by path
export function getFieldHelp(path: string): FieldHelpContent | null {
  return FIELD_HELP[path] ?? null;
}

// Get all field paths for a section
export function getFieldPathsForSection(section: string): string[] {
  return Object.keys(FIELD_HELP).filter((path) => path.startsWith(section));
}
