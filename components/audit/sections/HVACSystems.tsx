"use client";

import { useAudit } from "@/lib/audit-context";
import {
  TextField,
  NumberField,
  SelectField,
  ToggleField,
  TextareaField,
  RepeatableSection,
  MediaManager,
} from "../fields";
import type {
  HVACEquipmentType,
  CapacityUnit,
  FanSchedule,
  FilterCondition,
  CoilCondition,
  DuctCondition,
  HVACEquipment,
} from "@/lib/audit-types";

const EQUIPMENT_TYPE_OPTIONS = [
  { value: "boiler", label: "Boiler" },
  { value: "chiller", label: "Chiller" },
  { value: "rtu", label: "Rooftop Unit (RTU)" },
  { value: "split_system", label: "Split System" },
  { value: "heat_pump", label: "Heat Pump" },
  { value: "furnace", label: "Furnace" },
  { value: "other", label: "Other" },
];

const CAPACITY_UNIT_OPTIONS = [
  { value: "tons", label: "Tons" },
  { value: "btu", label: "BTU/hr" },
  { value: "kw", label: "kW" },
];

const FAN_SCHEDULE_OPTIONS = [
  { value: "auto", label: "Auto" },
  { value: "continuous", label: "Continuous" },
  { value: "scheduled", label: "Scheduled" },
];

const FILTER_CONDITION_OPTIONS = [
  { value: "clean", label: "Clean" },
  { value: "dirty", label: "Dirty" },
  { value: "very_dirty", label: "Very Dirty" },
  { value: "missing", label: "Missing" },
];

const COIL_CONDITION_OPTIONS = [
  { value: "clean", label: "Clean" },
  { value: "dirty", label: "Dirty" },
  { value: "damaged", label: "Damaged" },
  { value: "not_inspected", label: "Not Inspected" },
];

const DUCT_CONDITION_OPTIONS = [
  { value: "good", label: "Good" },
  { value: "damaged", label: "Damaged" },
  { value: "missing", label: "Missing" },
  { value: "na", label: "N/A" },
];

export function HVACSystems() {
  const { auditData, updateField, addHVACEquipment, removeHVACEquipment } =
    useAudit();
  const data = auditData.hvacSystems;

  const updateEquipment = (id: string, field: keyof HVACEquipment, value: unknown) => {
    const updatedInventory = data.equipmentInventory.map((eq) =>
      eq.id === id ? { ...eq, [field]: value } : eq
    );
    updateField("hvacSystems.equipmentInventory", updatedInventory);
  };

  return (
    <div className="space-y-8">
      {/* Equipment Inventory */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Equipment Inventory
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Add all HVAC equipment units in the building.
        </p>

        <RepeatableSection
          title=""
          items={data.equipmentInventory}
          onAdd={addHVACEquipment}
          onRemove={removeHVACEquipment}
          addLabel="Add Equipment"
          emptyMessage="No HVAC equipment added yet. Click 'Add Equipment' to start."
          renderItem={(item, index) => (
            <div className="space-y-4">
              <h4 className="font-medium text-foreground">
                Unit #{index + 1}
              </h4>
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Left: Equipment Data Fields */}
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                      path={`hvacSystems.equipment.equipmentType`}
                      label="Equipment Type"
                      value={(item as HVACEquipment).equipmentType}
                      onChange={(v) =>
                        updateEquipment(
                          item.id,
                          "equipmentType",
                          v as HVACEquipmentType | null
                        )
                      }
                      options={EQUIPMENT_TYPE_OPTIONS}
                    />
                    <TextField
                      path={`hvacSystems.equipment.manufacturer`}
                      label="Manufacturer"
                      value={(item as HVACEquipment).manufacturer}
                      onChange={(v) => updateEquipment(item.id, "manufacturer", v)}
                      placeholder="e.g., Carrier"
                    />
                    <TextField
                      path={`hvacSystems.equipment.modelNumber`}
                      label="Model Number"
                      value={(item as HVACEquipment).modelNumber}
                      onChange={(v) => updateEquipment(item.id, "modelNumber", v)}
                      placeholder="e.g., 48TM016A-521"
                    />
                    <TextField
                      path={`hvacSystems.equipment.serialNumber`}
                      label="Serial Number"
                      value={(item as HVACEquipment).serialNumber}
                      onChange={(v) => updateEquipment(item.id, "serialNumber", v)}
                    />
                    <NumberField
                      path={`hvacSystems.equipment.ageYearInstalled`}
                      label="Year Installed"
                      value={(item as HVACEquipment).ageYearInstalled}
                      onChange={(v) =>
                        updateEquipment(item.id, "ageYearInstalled", v)
                      }
                      placeholder="e.g., 2015"
                      min={1960}
                      max={new Date().getFullYear()}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <NumberField
                        path={`hvacSystems.equipment.capacity`}
                        label="Capacity"
                        value={(item as HVACEquipment).capacity}
                        onChange={(v) => updateEquipment(item.id, "capacity", v)}
                        placeholder="e.g., 5"
                        min={0}
                      />
                      <SelectField
                        path={`hvacSystems.equipment.capacityUnit`}
                        label="Unit"
                        value={(item as HVACEquipment).capacityUnit}
                        onChange={(v) =>
                          updateEquipment(
                            item.id,
                            "capacityUnit",
                            v as CapacityUnit | null
                          )
                        }
                        options={CAPACITY_UNIT_OPTIONS}
                      />
                    </div>
                  </div>
                </div>

                {/* Right: Equipment Photos */}
                <div className="lg:border-l lg:pl-6">
                  <MediaManager
                    module="hvacSystems"
                    equipmentId={item.id}
                    equipmentLabel={`Unit #${index + 1}`}
                    allowedCategories={["general", "nameplate", "condition", "deficiency"]}
                    showNameplateButton={true}
                  />
                </div>
              </div>
            </div>
          )}
        />
      </section>

      {/* Efficiency Ratings */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Efficiency Ratings
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Energy efficiency metrics for the primary HVAC system.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField
            path="hvacSystems.efficiencyRatings.seerRating"
            label="SEER Rating"
            value={data.efficiencyRatings.seerRating}
            onChange={(v) =>
              updateField("hvacSystems.efficiencyRatings.seerRating", v)
            }
            placeholder="e.g., 14"
            min={8}
            max={30}
          />
          <NumberField
            path="hvacSystems.efficiencyRatings.afueRating"
            label="AFUE Rating"
            value={data.efficiencyRatings.afueRating}
            onChange={(v) =>
              updateField("hvacSystems.efficiencyRatings.afueRating", v)
            }
            placeholder="e.g., 80"
            unit="%"
            min={60}
            max={100}
          />
          <NumberField
            path="hvacSystems.efficiencyRatings.copRating"
            label="COP Rating"
            value={data.efficiencyRatings.copRating}
            onChange={(v) =>
              updateField("hvacSystems.efficiencyRatings.copRating", v)
            }
            placeholder="e.g., 3.5"
            min={1}
            max={7}
            step={0.1}
          />
          <NumberField
            path="hvacSystems.efficiencyRatings.eerRating"
            label="EER Rating"
            value={data.efficiencyRatings.eerRating}
            onChange={(v) =>
              updateField("hvacSystems.efficiencyRatings.eerRating", v)
            }
            placeholder="e.g., 12"
            min={5}
            max={25}
          />
        </div>
      </section>

      {/* Operational Settings */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Operational Settings
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Current temperature setpoints and control configurations.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NumberField
            path="hvacSystems.operationalSettings.heatingSetpoint"
            label="Heating Setpoint"
            value={data.operationalSettings.heatingSetpoint}
            onChange={(v) =>
              updateField("hvacSystems.operationalSettings.heatingSetpoint", v)
            }
            placeholder="e.g., 70"
            unit="°F"
            min={50}
            max={80}
          />
          <NumberField
            path="hvacSystems.operationalSettings.coolingSetpoint"
            label="Cooling Setpoint"
            value={data.operationalSettings.coolingSetpoint}
            onChange={(v) =>
              updateField("hvacSystems.operationalSettings.coolingSetpoint", v)
            }
            placeholder="e.g., 74"
            unit="°F"
            min={65}
            max={85}
          />
          <SelectField
            path="hvacSystems.operationalSettings.fanSchedule"
            label="Fan Schedule"
            value={data.operationalSettings.fanSchedule}
            onChange={(v) =>
              updateField(
                "hvacSystems.operationalSettings.fanSchedule",
                v as FanSchedule | null
              )
            }
            options={FAN_SCHEDULE_OPTIONS}
          />
          <ToggleField
            path="hvacSystems.operationalSettings.economizerPresent"
            label="Economizer Present"
            value={data.operationalSettings.economizerPresent}
            onChange={(v) =>
              updateField("hvacSystems.operationalSettings.economizerPresent", v)
            }
          />
          <ToggleField
            path="hvacSystems.operationalSettings.economizerFunctional"
            label="Economizer Functional"
            value={data.operationalSettings.economizerFunctional}
            onChange={(v) =>
              updateField(
                "hvacSystems.operationalSettings.economizerFunctional",
                v
              )
            }
            showNa
          />
        </div>
      </section>

      {/* Maintenance Condition */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Maintenance Condition
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Current state of HVAC maintenance and components.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            path="hvacSystems.maintenanceCondition.filterCondition"
            label="Filter Condition"
            value={data.maintenanceCondition.filterCondition}
            onChange={(v) =>
              updateField(
                "hvacSystems.maintenanceCondition.filterCondition",
                v as FilterCondition | null
              )
            }
            options={FILTER_CONDITION_OPTIONS}
          />
          <TextField
            path="hvacSystems.maintenanceCondition.lastFilterChange"
            label="Last Filter Change"
            value={data.maintenanceCondition.lastFilterChange}
            onChange={(v) =>
              updateField("hvacSystems.maintenanceCondition.lastFilterChange", v)
            }
            placeholder="e.g., January 2024 or Unknown"
          />
          <SelectField
            path="hvacSystems.maintenanceCondition.coilCondition"
            label="Coil Condition"
            value={data.maintenanceCondition.coilCondition}
            onChange={(v) =>
              updateField(
                "hvacSystems.maintenanceCondition.coilCondition",
                v as CoilCondition | null
              )
            }
            options={COIL_CONDITION_OPTIONS}
          />
          <SelectField
            path="hvacSystems.maintenanceCondition.ductInsulationCondition"
            label="Duct Insulation Condition"
            value={data.maintenanceCondition.ductInsulationCondition}
            onChange={(v) =>
              updateField(
                "hvacSystems.maintenanceCondition.ductInsulationCondition",
                v as DuctCondition | null
              )
            }
            options={DUCT_CONDITION_OPTIONS}
          />
          <TextareaField
            path="hvacSystems.maintenanceCondition.generalMaintenanceNotes"
            label="General Maintenance Notes"
            value={data.maintenanceCondition.generalMaintenanceNotes}
            onChange={(v) =>
              updateField(
                "hvacSystems.maintenanceCondition.generalMaintenanceNotes",
                v
              )
            }
            placeholder="Any additional observations about HVAC maintenance or condition..."
            className="sm:col-span-2"
          />
        </div>
      </section>
    </div>
  );
}
