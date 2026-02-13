"use client";

import { useAudit } from "@/lib/audit-context";
import { TextField, NumberField, SelectField, ToggleField } from "../fields";
import type {
  WaterHeaterType,
  PipeInsulation,
  RecirculatingPumpControl,
} from "@/lib/audit-types";

const HEATER_TYPE_OPTIONS = [
  { value: "tank_electric", label: "Tank - Electric" },
  { value: "tank_gas", label: "Tank - Gas" },
  { value: "tankless_electric", label: "Tankless - Electric" },
  { value: "tankless_gas", label: "Tankless - Gas" },
  { value: "heat_pump", label: "Heat Pump" },
  { value: "boiler", label: "Boiler" },
  { value: "solar", label: "Solar" },
];

const PIPE_INSULATION_OPTIONS = [
  { value: "fully_insulated", label: "Fully Insulated" },
  { value: "partially_insulated", label: "Partially Insulated" },
  { value: "not_insulated", label: "Not Insulated" },
  { value: "unknown", label: "Unknown" },
];

const PUMP_CONTROL_OPTIONS = [
  { value: "timer", label: "Timer" },
  { value: "demand", label: "Demand" },
  { value: "continuous", label: "Continuous" },
  { value: "na", label: "N/A" },
];

export function DomesticHotWater() {
  const { auditData, updateField } = useAudit();
  const data = auditData.domesticHotWater;

  // Auto-calculate if recommended setting is met (120°F)
  const checkRecommendedSetting = (temp: number | null) => {
    if (temp === null) return null;
    return temp <= 120;
  };

  return (
    <div className="space-y-8">
      {/* Heater Details */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Heater Details
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Water heating equipment information.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            path="domesticHotWater.heaterDetails.heaterType"
            label="Heater Type"
            value={data.heaterDetails.heaterType}
            onChange={(v) =>
              updateField(
                "domesticHotWater.heaterDetails.heaterType",
                v as WaterHeaterType | null
              )
            }
            options={HEATER_TYPE_OPTIONS}
          />
          <NumberField
            path="domesticHotWater.heaterDetails.tankCapacity"
            label="Tank Capacity"
            value={data.heaterDetails.tankCapacity}
            onChange={(v) =>
              updateField("domesticHotWater.heaterDetails.tankCapacity", v)
            }
            placeholder="e.g., 50"
            unit="gal"
            min={0}
          />
          <NumberField
            path="domesticHotWater.heaterDetails.ageYearInstalled"
            label="Year Installed"
            value={data.heaterDetails.ageYearInstalled}
            onChange={(v) =>
              updateField("domesticHotWater.heaterDetails.ageYearInstalled", v)
            }
            placeholder="e.g., 2018"
            min={1980}
            max={new Date().getFullYear()}
          />
          <NumberField
            path="domesticHotWater.heaterDetails.efficiencyRating"
            label="Efficiency Rating"
            value={data.heaterDetails.efficiencyRating}
            onChange={(v) =>
              updateField("domesticHotWater.heaterDetails.efficiencyRating", v)
            }
            placeholder="e.g., 0.67 or 95"
            min={0}
            step={0.01}
          />
          <TextField
            path="domesticHotWater.heaterDetails.manufacturerModel"
            label="Manufacturer/Model"
            value={data.heaterDetails.manufacturerModel}
            onChange={(v) =>
              updateField("domesticHotWater.heaterDetails.manufacturerModel", v)
            }
            placeholder="e.g., Rheem XG50T06EC36U1"
            className="sm:col-span-2 lg:col-span-2"
          />
        </div>
      </section>

      {/* Setpoints */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Setpoints
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Water temperature settings.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            path="domesticHotWater.setpoints.currentTemperatureSetting"
            label="Current Temperature Setting"
            value={data.setpoints.currentTemperatureSetting}
            onChange={(v) => {
              updateField("domesticHotWater.setpoints.currentTemperatureSetting", v);
              updateField(
                "domesticHotWater.setpoints.recommendedSettingMet",
                checkRecommendedSetting(v)
              );
            }}
            placeholder="e.g., 120"
            unit="°F"
            min={90}
            max={180}
          />
          <div className="flex items-end">
            {data.setpoints.currentTemperatureSetting !== null && (
              <div
                className={`flex-1 p-3 rounded-lg ${
                  data.setpoints.recommendedSettingMet
                    ? "bg-emerald-50 border border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800"
                    : "bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800"
                }`}
              >
                <p
                  className={`text-sm font-medium ${
                    data.setpoints.recommendedSettingMet
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {data.setpoints.recommendedSettingMet
                    ? "Recommended setting met (120°F or below)"
                    : "Above recommended 120°F - consider lowering"}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Distribution */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Distribution
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Hot water distribution system details.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            path="domesticHotWater.distribution.hotWaterPipeInsulation"
            label="Hot Water Pipe Insulation"
            value={data.distribution.hotWaterPipeInsulation}
            onChange={(v) =>
              updateField(
                "domesticHotWater.distribution.hotWaterPipeInsulation",
                v as PipeInsulation | null
              )
            }
            options={PIPE_INSULATION_OPTIONS}
          />
          <ToggleField
            path="domesticHotWater.distribution.recirculatingPumpPresent"
            label="Recirculating Pump Present"
            value={data.distribution.recirculatingPumpPresent}
            onChange={(v) =>
              updateField(
                "domesticHotWater.distribution.recirculatingPumpPresent",
                v
              )
            }
          />
          <SelectField
            path="domesticHotWater.distribution.recirculatingPumpControlled"
            label="Recirculating Pump Control"
            value={data.distribution.recirculatingPumpControlled}
            onChange={(v) =>
              updateField(
                "domesticHotWater.distribution.recirculatingPumpControlled",
                v as RecirculatingPumpControl | null
              )
            }
            options={PUMP_CONTROL_OPTIONS}
          />
        </div>
      </section>
    </div>
  );
}
