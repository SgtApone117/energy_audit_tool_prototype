"use client";

import { useAudit } from "@/lib/audit-context";
import {
  TextField,
  NumberField,
  SelectField,
  ToggleField,
  MultiSelectField,
  TextareaField,
  RepeatableSection,
  MediaManager,
} from "../fields";
import type {
  BulbType,
  LightingControlType,
  OccupancySensorType,
  DaylightSensorType,
  LightingZone,
} from "@/lib/audit-types";

const BULB_TYPE_OPTIONS = [
  { value: "led", label: "LED" },
  { value: "t8_fluorescent", label: "T8 Fluorescent" },
  { value: "t12_fluorescent", label: "T12 Fluorescent" },
  { value: "cfl", label: "CFL" },
  { value: "incandescent", label: "Incandescent" },
  { value: "metal_halide", label: "Metal Halide" },
  { value: "other", label: "Other" },
];

const CONTROL_TYPE_OPTIONS = [
  { value: "manual_switches", label: "Manual Switches" },
  { value: "occupancy_sensors", label: "Occupancy Sensors" },
  { value: "daylight_harvesting", label: "Daylight Harvesting" },
  { value: "timers", label: "Timers" },
  { value: "dimming", label: "Dimming" },
  { value: "bas_controlled", label: "BAS Controlled" },
];

const OCCUPANCY_SENSOR_OPTIONS = [
  { value: "pir", label: "PIR (Passive Infrared)" },
  { value: "ultrasonic", label: "Ultrasonic" },
  { value: "dual_tech", label: "Dual Technology" },
  { value: "na", label: "N/A" },
];

const DAYLIGHT_SENSOR_OPTIONS = [
  { value: "photocell", label: "Photocell" },
  { value: "integrated", label: "Integrated" },
  { value: "na", label: "N/A" },
];

export function LightingSystems() {
  const { auditData, updateField, addLightingZone, removeLightingZone } =
    useAudit();
  const data = auditData.lightingSystems;

  const updateZone = (id: string, field: keyof LightingZone, value: unknown) => {
    const updatedZones = data.zones.map((zone) => {
      if (zone.id === id) {
        const updatedZone = { ...zone, [field]: value };
        // Auto-calculate total wattage
        if (field === "wattagePerFixture" || field === "fixtureCount") {
          const wattage = updatedZone.wattagePerFixture ?? 0;
          const count = updatedZone.fixtureCount ?? 0;
          updatedZone.totalZoneWattage = wattage * count;
        }
        return updatedZone;
      }
      return zone;
    });
    updateField("lightingSystems.zones", updatedZones);
  };

  return (
    <div className="space-y-8">
      {/* Lighting Zones */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Lamp/Fixture Inventory
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Document lighting by zone or area.
        </p>

        <RepeatableSection
          title=""
          items={data.zones}
          onAdd={addLightingZone}
          onRemove={removeLightingZone}
          addLabel="Add Zone"
          emptyMessage="No lighting zones added yet. Click 'Add Zone' to start."
          renderItem={(item, index) => (
            <div className="space-y-4">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Left: Zone Data Fields */}
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      path={`lightingSystems.zone.zoneName`}
                      label="Zone Name"
                      value={(item as LightingZone).zoneName}
                      onChange={(v) => updateZone(item.id, "zoneName", v)}
                      placeholder="e.g., Main Office Area"
                      className="sm:col-span-2"
                    />
                    <SelectField
                      path={`lightingSystems.zone.bulbType`}
                      label="Bulb Type"
                      value={(item as LightingZone).bulbType}
                      onChange={(v) =>
                        updateZone(item.id, "bulbType", v as BulbType | null)
                      }
                      options={BULB_TYPE_OPTIONS}
                    />
                    <NumberField
                      path={`lightingSystems.zone.wattagePerFixture`}
                      label="Wattage/Fixture"
                      value={(item as LightingZone).wattagePerFixture}
                      onChange={(v) => updateZone(item.id, "wattagePerFixture", v)}
                      placeholder="e.g., 32"
                      unit="W"
                      min={0}
                    />
                    <NumberField
                      path={`lightingSystems.zone.fixtureCount`}
                      label="Fixture Count"
                      value={(item as LightingZone).fixtureCount}
                      onChange={(v) => updateZone(item.id, "fixtureCount", v)}
                      placeholder="e.g., 24"
                      min={0}
                    />
                  </div>
                  {(item as LightingZone).totalZoneWattage !== null &&
                    (item as LightingZone).totalZoneWattage! > 0 && (
                      <div className="text-sm text-muted-foreground">
                        Total Zone Wattage:{" "}
                        <span className="font-medium text-foreground">
                          {(item as LightingZone).totalZoneWattage?.toLocaleString()} W
                        </span>
                      </div>
                    )}
                </div>

                {/* Right: Zone Photos */}
                <div className="lg:border-l lg:pl-6">
                  <MediaManager
                    module="lightingSystems"
                    equipmentId={item.id}
                    equipmentLabel={(item as LightingZone).zoneName || `Zone #${index + 1}`}
                    allowedCategories={["general", "condition"]}
                  />
                </div>
              </div>
            </div>
          )}
        />

        {data.zones.length > 0 && (
          <div className="mt-4 p-4 rounded-lg bg-primary/10 border border-primary/20">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                Total Connected Load
              </span>
              <span className="text-lg font-semibold text-primary">
                {data.zones
                  .reduce((sum, z) => sum + (z.totalZoneWattage ?? 0), 0)
                  .toLocaleString()}{" "}
                W
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Controls */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">Controls</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Lighting control methods in use.
        </p>

        <div className="space-y-4">
          <MultiSelectField
            path="lightingSystems.controls.controlTypes"
            label="Control Types"
            value={data.controls.controlTypes}
            onChange={(v) =>
              updateField(
                "lightingSystems.controls.controlTypes",
                v as LightingControlType[]
              )
            }
            options={CONTROL_TYPE_OPTIONS}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              path="lightingSystems.controls.occupancySensorType"
              label="Occupancy Sensor Type"
              value={data.controls.occupancySensorType}
              onChange={(v) =>
                updateField(
                  "lightingSystems.controls.occupancySensorType",
                  v as OccupancySensorType | null
                )
              }
              options={OCCUPANCY_SENSOR_OPTIONS}
            />
            <SelectField
              path="lightingSystems.controls.daylightSensorType"
              label="Daylight Sensor Type"
              value={data.controls.daylightSensorType}
              onChange={(v) =>
                updateField(
                  "lightingSystems.controls.daylightSensorType",
                  v as DaylightSensorType | null
                )
              }
              options={DAYLIGHT_SENSOR_OPTIONS}
            />
          </div>
        </div>
      </section>

      {/* Visual Assessment */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Visual Assessment
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Observations about lighting conditions and efficiency opportunities.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <ToggleField
            path="lightingSystems.visualAssessment.overLitAreasObserved"
            label="Over-lit Areas Observed"
            value={data.visualAssessment.overLitAreasObserved}
            onChange={(v) =>
              updateField(
                "lightingSystems.visualAssessment.overLitAreasObserved",
                v
              )
            }
          />
          <ToggleField
            path="lightingSystems.visualAssessment.lightsOnInUnoccupiedSpaces"
            label="Lights On in Unoccupied Spaces"
            value={data.visualAssessment.lightsOnInUnoccupiedSpaces}
            onChange={(v) =>
              updateField(
                "lightingSystems.visualAssessment.lightsOnInUnoccupiedSpaces",
                v
              )
            }
          />
          {data.visualAssessment.overLitAreasObserved && (
            <TextareaField
              path="lightingSystems.visualAssessment.overLitAreasDescription"
              label="Over-lit Areas Description"
              value={data.visualAssessment.overLitAreasDescription}
              onChange={(v) =>
                updateField(
                  "lightingSystems.visualAssessment.overLitAreasDescription",
                  v
                )
              }
              placeholder="Describe areas that appear over-lit..."
              className="sm:col-span-2"
            />
          )}
          <TextareaField
            path="lightingSystems.visualAssessment.notes"
            label="Additional Notes"
            value={data.visualAssessment.notes}
            onChange={(v) =>
              updateField("lightingSystems.visualAssessment.notes", v)
            }
            placeholder="Any other observations about lighting..."
            className="sm:col-span-2"
          />
        </div>
      </section>
    </div>
  );
}
