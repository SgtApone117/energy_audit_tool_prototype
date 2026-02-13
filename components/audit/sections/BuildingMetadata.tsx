"use client";

import { useAudit } from "@/lib/audit-context";
import { TextField, NumberField, SelectField, ToggleField, MediaManager } from "../fields";
import type { OccupancyType, SeasonalVariation, DailySchedule, PrimaryUseType } from "@/lib/audit-types";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  PRIMARY_USE_TYPE_OPTIONS,
  getAnnualOperatingHours,
  getCoincidenceFactors,
} from "@/lib/ct-psd-constants";

const OCCUPANCY_OPTIONS = [
  { value: "office", label: "Office" },
  { value: "retail", label: "Retail" },
  { value: "restaurant", label: "Restaurant" },
  { value: "warehouse", label: "Warehouse" },
  { value: "mixed_use", label: "Mixed-use" },
  { value: "other", label: "Other" },
];

const SEASONAL_VARIATION_OPTIONS = [
  { value: "none", label: "None - Consistent year-round" },
  { value: "mild", label: "Mild - Some seasonal fluctuation" },
  { value: "significant", label: "Significant - Major seasonal changes" },
];

const PRIMARY_USE_OPTIONS = PRIMARY_USE_TYPE_OPTIONS.map((opt) => ({
  value: opt.value,
  label: opt.label,
}));

const DAY_LABELS: Record<string, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

const TIME_OPTIONS = [
  { value: "", label: "—" },
  { value: "00:00", label: "12:00 AM" },
  { value: "01:00", label: "1:00 AM" },
  { value: "02:00", label: "2:00 AM" },
  { value: "03:00", label: "3:00 AM" },
  { value: "04:00", label: "4:00 AM" },
  { value: "05:00", label: "5:00 AM" },
  { value: "06:00", label: "6:00 AM" },
  { value: "07:00", label: "7:00 AM" },
  { value: "08:00", label: "8:00 AM" },
  { value: "09:00", label: "9:00 AM" },
  { value: "10:00", label: "10:00 AM" },
  { value: "11:00", label: "11:00 AM" },
  { value: "12:00", label: "12:00 PM" },
  { value: "13:00", label: "1:00 PM" },
  { value: "14:00", label: "2:00 PM" },
  { value: "15:00", label: "3:00 PM" },
  { value: "16:00", label: "4:00 PM" },
  { value: "17:00", label: "5:00 PM" },
  { value: "18:00", label: "6:00 PM" },
  { value: "19:00", label: "7:00 PM" },
  { value: "20:00", label: "8:00 PM" },
  { value: "21:00", label: "9:00 PM" },
  { value: "22:00", label: "10:00 PM" },
  { value: "23:00", label: "11:00 PM" },
];

export function BuildingMetadata() {
  const { auditData, updateField } = useAudit();
  const data = auditData.buildingMetadata;

  // Auto-calculate occupancy density
  const occupancyDensity = useMemo(() => {
    const sqft = data.dimensions.totalGrossSqFt;
    const headcount = data.occupancyPatterns.averageHeadcount;
    if (sqft && headcount && headcount > 0) {
      return Math.round(sqft / headcount);
    }
    return null;
  }, [data.dimensions.totalGrossSqFt, data.occupancyPatterns.averageHeadcount]);

  // Get coincidence factors based on primary use type
  const coincidenceFactors = useMemo(() => {
    return getCoincidenceFactors(data.propertyDetails.primaryUseType);
  }, [data.propertyDetails.primaryUseType]);

  // Update schedule for a specific day
  const updateScheduleDay = (dayIndex: number, updates: Partial<DailySchedule>) => {
    const newSchedule = data.occupancyPatterns.schedule.map((day, i) =>
      i === dayIndex ? { ...day, ...updates } : day
    );
    updateField("buildingMetadata.occupancyPatterns.schedule", newSchedule);
  };

  return (
    <div className="space-y-8">
      {/* Property Details */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Property Details
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Basic information about the building being audited.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            path="buildingMetadata.propertyDetails.buildingName"
            label="Building Name"
            value={data.propertyDetails.buildingName}
            onChange={(v) =>
              updateField("buildingMetadata.propertyDetails.buildingName", v)
            }
            placeholder="e.g., Sunrise Office Park"
          />
          <TextField
            path="buildingMetadata.propertyDetails.address"
            label="Address"
            value={data.propertyDetails.address}
            onChange={(v) =>
              updateField("buildingMetadata.propertyDetails.address", v)
            }
            placeholder="e.g., 123 Main St, Portland, OR 97201"
            className="sm:col-span-2"
          />
          <NumberField
            path="buildingMetadata.propertyDetails.yearBuilt"
            label="Year Built"
            value={data.propertyDetails.yearBuilt}
            onChange={(v) =>
              updateField("buildingMetadata.propertyDetails.yearBuilt", v)
            }
            placeholder="e.g., 1985"
            min={1800}
            max={new Date().getFullYear()}
          />
          <SelectField
            path="buildingMetadata.propertyDetails.occupancyType"
            label="Occupancy Type"
            value={data.propertyDetails.occupancyType}
            onChange={(v) =>
              updateField(
                "buildingMetadata.propertyDetails.occupancyType",
                v as OccupancyType | null
              )
            }
            options={OCCUPANCY_OPTIONS}
          />
          <SelectField
            path="buildingMetadata.propertyDetails.primaryUseType"
            label="Primary Use Type (CT PSD)"
            value={data.propertyDetails.primaryUseType}
            onChange={(v) => {
              const useType = v as PrimaryUseType | null;
              updateField("buildingMetadata.propertyDetails.primaryUseType", useType);
              // Auto-fill hours if using PSD defaults
              if (data.occupancyPatterns.operationalProfile.usePsdDefaults && useType) {
                const hours = getAnnualOperatingHours(useType);
                const factors = getCoincidenceFactors(useType);
                updateField("buildingMetadata.occupancyPatterns.operationalProfile.annualOperatingHours", hours);
                updateField("buildingMetadata.occupancyPatterns.operationalProfile.summerCoincidenceFactor", factors.summer);
                updateField("buildingMetadata.occupancyPatterns.operationalProfile.winterCoincidenceFactor", factors.winter);
              }
            }}
            options={PRIMARY_USE_OPTIONS}
          />
        </div>
      </section>

      {/* Dimensions */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Dimensions
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Building size and floor information.
        </p>

        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField
            path="buildingMetadata.dimensions.totalGrossSqFt"
            label="Total Gross Square Footage"
            value={data.dimensions.totalGrossSqFt}
            onChange={(v) =>
              updateField("buildingMetadata.dimensions.totalGrossSqFt", v)
            }
            placeholder="e.g., 25000"
            unit="ft²"
            min={0}
          />
          <NumberField
            path="buildingMetadata.dimensions.netLeasableArea"
            label="Net Leasable Area"
            value={data.dimensions.netLeasableArea}
            onChange={(v) =>
              updateField("buildingMetadata.dimensions.netLeasableArea", v)
            }
            placeholder="e.g., 22000"
            unit="ft²"
            min={0}
          />
          <NumberField
            path="buildingMetadata.dimensions.numberOfFloors"
            label="Number of Floors"
            value={data.dimensions.numberOfFloors}
            onChange={(v) =>
              updateField("buildingMetadata.dimensions.numberOfFloors", v)
            }
            placeholder="e.g., 3"
            min={1}
            max={200}
          />
        </div>
      </section>

      {/* Occupancy Patterns */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Occupancy Patterns
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          When and how the building is typically used.
        </p>

        {/* Weekly Schedule Grid */}
        <div className="mb-6">
          <label className="text-sm font-medium text-foreground mb-3 block">
            Weekly Operating Schedule
          </label>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground w-20">Day</th>
                  <th className="px-3 py-2 text-center font-medium text-muted-foreground w-20">Open</th>
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">Open Time</th>
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground">Close Time</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.occupancyPatterns.schedule.map((day, index) => (
                  <tr
                    key={day.day}
                    className={cn(
                      "transition-colors",
                      day.isOpen ? "bg-background" : "bg-muted/30"
                    )}
                  >
                    <td className="px-3 py-2 font-medium">
                      {DAY_LABELS[day.day]}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={day.isOpen}
                        onChange={(e) =>
                          updateScheduleDay(index, {
                            isOpen: e.target.checked,
                            openTime: e.target.checked ? "08:00" : null,
                            closeTime: e.target.checked ? "18:00" : null,
                          })
                        }
                        className="h-4 w-4 rounded border-input"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={day.openTime || ""}
                        onChange={(e) =>
                          updateScheduleDay(index, { openTime: e.target.value || null })
                        }
                        disabled={!day.isOpen}
                        className={cn(
                          "w-full h-8 px-2 rounded border border-input bg-background text-sm",
                          "disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                      >
                        {TIME_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={day.closeTime || ""}
                        onChange={(e) =>
                          updateScheduleDay(index, { closeTime: e.target.value || null })
                        }
                        disabled={!day.isOpen}
                        className={cn(
                          "w-full h-8 px-2 rounded border border-input bg-background text-sm",
                          "disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                      >
                        {TIME_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary notes field */}
        <div className="mb-6">
          <TextField
            path="buildingMetadata.occupancyPatterns.weeklyOperatingHours"
            label="Operating Hours Notes"
            value={data.occupancyPatterns.weeklyOperatingHours}
            onChange={(v) =>
              updateField(
                "buildingMetadata.occupancyPatterns.weeklyOperatingHours",
                v
              )
            }
            placeholder="e.g., Extended hours during holiday season, early close Fridays in summer"
          />
        </div>

        {/* Headcount and Peak Occupancy */}
        <div className="grid gap-4 sm:grid-cols-3 mb-6">
          <NumberField
            path="buildingMetadata.occupancyPatterns.averageHeadcount"
            label="Average Headcount"
            value={data.occupancyPatterns.averageHeadcount}
            onChange={(v) =>
              updateField("buildingMetadata.occupancyPatterns.averageHeadcount", v)
            }
            placeholder="e.g., 50"
            min={0}
          />
          <NumberField
            path="buildingMetadata.occupancyPatterns.peakOccupancy"
            label="Peak Occupancy"
            value={data.occupancyPatterns.peakOccupancy}
            onChange={(v) =>
              updateField("buildingMetadata.occupancyPatterns.peakOccupancy", v)
            }
            placeholder="e.g., 75"
            min={0}
          />
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">
              Occupancy Density
            </label>
            <div className="h-10 px-3 rounded-md border border-input bg-muted/50 flex items-center">
              <span className="text-sm text-muted-foreground">
                {occupancyDensity !== null
                  ? `${occupancyDensity} ft²/person`
                  : "Enter sqft and headcount"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Auto-calculated</p>
          </div>
        </div>

        {/* Seasonal Variation */}
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            path="buildingMetadata.occupancyPatterns.seasonalVariation"
            label="Seasonal Variation"
            value={data.occupancyPatterns.seasonalVariation}
            onChange={(v) =>
              updateField(
                "buildingMetadata.occupancyPatterns.seasonalVariation",
                v as SeasonalVariation | null
              )
            }
            options={SEASONAL_VARIATION_OPTIONS}
          />
          <TextField
            path="buildingMetadata.occupancyPatterns.seasonalNotes"
            label="Seasonal Notes"
            value={data.occupancyPatterns.seasonalNotes}
            onChange={(v) =>
              updateField("buildingMetadata.occupancyPatterns.seasonalNotes", v)
            }
            placeholder="e.g., Lower occupancy in summer months"
          />
        </div>
      </section>

      {/* Operational Profile - CT PSD */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Operational Profile
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Annual operating hours for CT PSD savings calculations.
        </p>

        <div className="space-y-6">
          {/* PSD Defaults Toggle: when true use CT PSD 2026 defaults; when false user can enter site-specific values */}
          <ToggleField
            path="buildingMetadata.occupancyPatterns.operationalProfile.usePsdDefaults"
            label="Use CT PSD 2026 Defaults"
            value={data.occupancyPatterns.operationalProfile.usePsdDefaults}
            onChange={(v) => {
              const usePsd = v === true;
              updateField("buildingMetadata.occupancyPatterns.operationalProfile.usePsdDefaults", usePsd);
              if (usePsd && data.propertyDetails.primaryUseType) {
                const hours = getAnnualOperatingHours(data.propertyDetails.primaryUseType);
                const factors = getCoincidenceFactors(data.propertyDetails.primaryUseType);
                updateField("buildingMetadata.occupancyPatterns.operationalProfile.annualOperatingHours", hours ?? null);
                updateField("buildingMetadata.occupancyPatterns.operationalProfile.summerCoincidenceFactor", factors.summer);
                updateField("buildingMetadata.occupancyPatterns.operationalProfile.winterCoincidenceFactor", factors.winter);
              }
            }}
          />

          {/* Hours and Coincidence Factors: when usePsdDefaults true, values come from PSD; when false, user overrides */}
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField
              path="buildingMetadata.occupancyPatterns.operationalProfile.annualOperatingHours"
              label="Annual Operating Hours"
              value={data.occupancyPatterns.operationalProfile.annualOperatingHours}
              onChange={(v) => updateField("buildingMetadata.occupancyPatterns.operationalProfile.annualOperatingHours", v)}
              placeholder="e.g., 3000"
              min={0}
              max={8760}
              unit="hrs/yr"
              disabled={data.occupancyPatterns.operationalProfile.usePsdDefaults}
            />

            {data.occupancyPatterns.operationalProfile.usePsdDefaults ? (
              <>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">
                    Summer Coincidence Factor
                  </label>
                  <div className="h-10 px-3 rounded-md border border-input bg-muted/50 flex items-center">
                    <span className="text-sm text-muted-foreground">
                      {coincidenceFactors.summer !== null ? `${coincidenceFactors.summer}%` : "Select use type"}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">
                    Winter Coincidence Factor
                  </label>
                  <div className="h-10 px-3 rounded-md border border-input bg-muted/50 flex items-center">
                    <span className="text-sm text-muted-foreground">
                      {coincidenceFactors.winter !== null ? `${coincidenceFactors.winter}%` : "Select use type"}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <NumberField
                  path="buildingMetadata.occupancyPatterns.operationalProfile.summerCoincidenceFactor"
                  label="Summer Coincidence Factor"
                  value={data.occupancyPatterns.operationalProfile.summerCoincidenceFactor}
                  onChange={(v) => updateField("buildingMetadata.occupancyPatterns.operationalProfile.summerCoincidenceFactor", v)}
                  placeholder="%"
                  min={0}
                  max={100}
                  unit="%"
                />
                <NumberField
                  path="buildingMetadata.occupancyPatterns.operationalProfile.winterCoincidenceFactor"
                  label="Winter Coincidence Factor"
                  value={data.occupancyPatterns.operationalProfile.winterCoincidenceFactor}
                  onChange={(v) => updateField("buildingMetadata.occupancyPatterns.operationalProfile.winterCoincidenceFactor", v)}
                  placeholder="%"
                  min={0}
                  max={100}
                  unit="%"
                />
              </>
            )}
          </div>
        </div>
      </section>

      {/* Building Photos */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Building Photos
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Photos of the building exterior, entrance, and general features.
        </p>
        <MediaManager
          module="buildingMetadata"
          allowedCategories={["general", "condition"]}
        />
      </section>
    </div>
  );
}
