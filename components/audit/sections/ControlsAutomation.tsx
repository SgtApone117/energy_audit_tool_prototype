"use client";

import { useAudit } from "@/lib/audit-context";
import { TextField, NumberField, SelectField, ToggleField, TextareaField } from "../fields";
import type { ControlSystemType, CalibrationStatus } from "@/lib/audit-types";

const CONTROL_SYSTEM_OPTIONS = [
  { value: "manual_only", label: "Manual Only" },
  { value: "programmable_thermostats", label: "Programmable Thermostats" },
  { value: "basic_bas", label: "Basic BAS" },
  { value: "advanced_bas", label: "Advanced BAS" },
  { value: "smart_building", label: "Smart Building" },
];

const CALIBRATION_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unknown", label: "Unknown" },
];

export function ControlsAutomation() {
  const { auditData, updateField } = useAudit();
  const data = auditData.controlsAutomation;

  const hasBAS =
    data.systemType.controlSystem === "basic_bas" ||
    data.systemType.controlSystem === "advanced_bas" ||
    data.systemType.controlSystem === "smart_building";

  return (
    <div className="space-y-8">
      {/* System Type */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          System Type
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Building automation and control system details.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            path="controlsAutomation.systemType.controlSystem"
            label="Control System"
            value={data.systemType.controlSystem}
            onChange={(v) =>
              updateField(
                "controlsAutomation.systemType.controlSystem",
                v as ControlSystemType | null
              )
            }
            options={CONTROL_SYSTEM_OPTIONS}
          />
          {hasBAS && (
            <>
              <TextField
                path="controlsAutomation.systemType.basManufacturer"
                label="BAS Manufacturer"
                value={data.systemType.basManufacturer}
                onChange={(v) =>
                  updateField("controlsAutomation.systemType.basManufacturer", v)
                }
                placeholder="e.g., Johnson Controls Metasys"
              />
              <NumberField
                path="controlsAutomation.systemType.systemAge"
                label="System Age"
                value={data.systemType.systemAge}
                onChange={(v) =>
                  updateField("controlsAutomation.systemType.systemAge", v)
                }
                placeholder="e.g., 8"
                unit="years"
                min={0}
                max={50}
              />
            </>
          )}
        </div>
      </section>

      {/* Sequencing */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Sequencing
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Control sequence issues and conflicts.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <ToggleField
            path="controlsAutomation.sequencing.simultaneousHeatingCoolingObserved"
            label="Simultaneous Heating/Cooling Observed"
            value={data.sequencing.simultaneousHeatingCoolingObserved}
            onChange={(v) =>
              updateField(
                "controlsAutomation.sequencing.simultaneousHeatingCoolingObserved",
                v
              )
            }
          />
          <TextareaField
            path="controlsAutomation.sequencing.zoneConflictsNoted"
            label="Zone Conflicts Noted"
            value={data.sequencing.zoneConflictsNoted}
            onChange={(v) =>
              updateField("controlsAutomation.sequencing.zoneConflictsNoted", v)
            }
            placeholder="Describe any observed zone conflicts or control issues..."
            className="sm:col-span-2"
          />
        </div>

        {data.sequencing.simultaneousHeatingCoolingObserved && (
          <div className="mt-4 p-4 rounded-lg bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
            <p className="text-sm text-amber-700 dark:text-amber-300">
              <strong>Energy Waste Alert:</strong> Simultaneous heating and
              cooling is a significant source of energy waste. This should be
              addressed in recommendations.
            </p>
          </div>
        )}
      </section>

      {/* Sensors */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">Sensors</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Building sensors for demand-controlled ventilation and optimization.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <ToggleField
            path="controlsAutomation.sensors.co2SensorsPresent"
            label="CO2 Sensors Present"
            value={data.sensors.co2SensorsPresent}
            onChange={(v) =>
              updateField("controlsAutomation.sensors.co2SensorsPresent", v)
            }
          />
          {data.sensors.co2SensorsPresent && (
            <SelectField
              path="controlsAutomation.sensors.co2SensorsCalibrated"
              label="CO2 Sensors Calibrated"
              value={data.sensors.co2SensorsCalibrated}
              onChange={(v) =>
                updateField(
                  "controlsAutomation.sensors.co2SensorsCalibrated",
                  v as CalibrationStatus | null
                )
              }
              options={CALIBRATION_OPTIONS}
            />
          )}
          <ToggleField
            path="controlsAutomation.sensors.outsideAirTempSensorPresent"
            label="Outside Air Temp Sensor Present"
            value={data.sensors.outsideAirTempSensorPresent}
            onChange={(v) =>
              updateField(
                "controlsAutomation.sensors.outsideAirTempSensorPresent",
                v
              )
            }
          />
          {data.sensors.outsideAirTempSensorPresent && (
            <SelectField
              path="controlsAutomation.sensors.oatSensorCalibrated"
              label="OAT Sensor Calibrated"
              value={data.sensors.oatSensorCalibrated}
              onChange={(v) =>
                updateField(
                  "controlsAutomation.sensors.oatSensorCalibrated",
                  v as CalibrationStatus | null
                )
              }
              options={CALIBRATION_OPTIONS}
            />
          )}
          <TextareaField
            path="controlsAutomation.sensors.otherSensors"
            label="Other Sensors"
            value={data.sensors.otherSensors}
            onChange={(v) =>
              updateField("controlsAutomation.sensors.otherSensors", v)
            }
            placeholder="List any other sensors present (humidity, pressure, etc.)..."
            className="sm:col-span-2"
          />
        </div>
      </section>
    </div>
  );
}
