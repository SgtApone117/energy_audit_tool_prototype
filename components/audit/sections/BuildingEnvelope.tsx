"use client";

import { useAudit } from "@/lib/audit-context";
import { NumberField, SelectField, TextareaField, MediaManager } from "../fields";
import type {
  InsulationType,
  ExteriorMaterial,
  WindowPaneType,
  FrameMaterial,
  ConditionRating,
  GapSeverity,
  AirLeakageAssessment,
} from "@/lib/audit-types";

const INSULATION_OPTIONS = [
  { value: "fiberglass", label: "Fiberglass" },
  { value: "spray_foam", label: "Spray Foam" },
  { value: "cellulose", label: "Cellulose" },
  { value: "rigid_foam", label: "Rigid Foam" },
  { value: "none", label: "None" },
  { value: "unknown", label: "Unknown" },
];

const EXTERIOR_MATERIAL_OPTIONS = [
  { value: "brick", label: "Brick" },
  { value: "metal", label: "Metal" },
  { value: "stucco", label: "Stucco" },
  { value: "wood", label: "Wood" },
  { value: "concrete", label: "Concrete" },
  { value: "other", label: "Other" },
];

const WINDOW_PANE_OPTIONS = [
  { value: "single", label: "Single Pane" },
  { value: "double", label: "Double Pane" },
  { value: "triple", label: "Triple Pane" },
];

const FRAME_MATERIAL_OPTIONS = [
  { value: "aluminum", label: "Aluminum" },
  { value: "wood", label: "Wood" },
  { value: "vinyl", label: "Vinyl" },
  { value: "fiberglass", label: "Fiberglass" },
];

const CONDITION_OPTIONS = [
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "poor", label: "Poor" },
  { value: "none", label: "None" },
];

const GAP_SEVERITY_OPTIONS = [
  { value: "none", label: "None" },
  { value: "minor", label: "Minor" },
  { value: "moderate", label: "Moderate" },
  { value: "severe", label: "Severe" },
];

const AIR_LEAKAGE_OPTIONS = [
  { value: "tight", label: "Tight" },
  { value: "average", label: "Average" },
  { value: "leaky", label: "Leaky" },
  { value: "not_tested", label: "Not Tested" },
];

export function BuildingEnvelope() {
  const { auditData, updateField } = useAudit();
  const data = auditData.buildingEnvelope;

  return (
    <div className="space-y-8">
      {/* Walls & Roof */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Walls & Roof
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Insulation and construction materials for the building shell.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            path="buildingEnvelope.wallsAndRoof.wallInsulationType"
            label="Wall Insulation Type"
            value={data.wallsAndRoof.wallInsulationType}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.wallsAndRoof.wallInsulationType",
                v as InsulationType | null
              )
            }
            options={INSULATION_OPTIONS}
          />
          <NumberField
            path="buildingEnvelope.wallsAndRoof.wallRValue"
            label="Wall R-Value"
            value={data.wallsAndRoof.wallRValue}
            onChange={(v) =>
              updateField("buildingEnvelope.wallsAndRoof.wallRValue", v)
            }
            placeholder="e.g., 13"
            min={0}
            max={60}
          />
          <SelectField
            path="buildingEnvelope.wallsAndRoof.exteriorWallMaterial"
            label="Exterior Wall Material"
            value={data.wallsAndRoof.exteriorWallMaterial}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.wallsAndRoof.exteriorWallMaterial",
                v as ExteriorMaterial | null
              )
            }
            options={EXTERIOR_MATERIAL_OPTIONS}
          />
          <SelectField
            path="buildingEnvelope.wallsAndRoof.roofInsulationType"
            label="Roof Insulation Type"
            value={data.wallsAndRoof.roofInsulationType}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.wallsAndRoof.roofInsulationType",
                v as InsulationType | null
              )
            }
            options={INSULATION_OPTIONS}
          />
          <NumberField
            path="buildingEnvelope.wallsAndRoof.roofRValue"
            label="Roof R-Value"
            value={data.wallsAndRoof.roofRValue}
            onChange={(v) =>
              updateField("buildingEnvelope.wallsAndRoof.roofRValue", v)
            }
            placeholder="e.g., 30"
            min={0}
            max={80}
          />
          <NumberField
            path="buildingEnvelope.wallsAndRoof.estimatedWallAreaSqFt"
            label="Est. Wall Area (sq ft)"
            value={data.wallsAndRoof.estimatedWallAreaSqFt}
            onChange={(v) =>
              updateField("buildingEnvelope.wallsAndRoof.estimatedWallAreaSqFt", v)
            }
            placeholder="For savings calc"
            min={0}
          />
          <NumberField
            path="buildingEnvelope.wallsAndRoof.estimatedRoofAreaSqFt"
            label="Est. Roof Area (sq ft)"
            value={data.wallsAndRoof.estimatedRoofAreaSqFt}
            onChange={(v) =>
              updateField("buildingEnvelope.wallsAndRoof.estimatedRoofAreaSqFt", v)
            }
            placeholder="For savings calc"
            min={0}
          />
          <NumberField
            path="buildingEnvelope.wallsAndRoof.targetWallRValue"
            label="Target Wall R-Value"
            value={data.wallsAndRoof.targetWallRValue}
            onChange={(v) =>
              updateField("buildingEnvelope.wallsAndRoof.targetWallRValue", v)
            }
            placeholder="After improvement"
            min={0}
            max={60}
          />
          <NumberField
            path="buildingEnvelope.wallsAndRoof.targetRoofRValue"
            label="Target Roof R-Value"
            value={data.wallsAndRoof.targetRoofRValue}
            onChange={(v) =>
              updateField("buildingEnvelope.wallsAndRoof.targetRoofRValue", v)
            }
            placeholder="After improvement"
            min={0}
            max={80}
          />
        </div>
      </section>

      {/* Windows & Doors */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Windows & Doors
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Fenestration details and condition assessment.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            path="buildingEnvelope.windowsAndDoors.windowPaneType"
            label="Window Pane Type"
            value={data.windowsAndDoors.windowPaneType}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.windowsAndDoors.windowPaneType",
                v as WindowPaneType | null
              )
            }
            options={WINDOW_PANE_OPTIONS}
          />
          <SelectField
            path="buildingEnvelope.windowsAndDoors.frameMaterial"
            label="Frame Material"
            value={data.windowsAndDoors.frameMaterial}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.windowsAndDoors.frameMaterial",
                v as FrameMaterial | null
              )
            }
            options={FRAME_MATERIAL_OPTIONS}
          />
          <SelectField
            path="buildingEnvelope.windowsAndDoors.weatherStrippingCondition"
            label="Weather-stripping Condition"
            value={data.windowsAndDoors.weatherStrippingCondition}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.windowsAndDoors.weatherStrippingCondition",
                v as ConditionRating | null
              )
            }
            options={CONDITION_OPTIONS}
          />
          <NumberField
            path="buildingEnvelope.windowsAndDoors.approximateWindowCount"
            label="Approximate Window Count"
            value={data.windowsAndDoors.approximateWindowCount}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.windowsAndDoors.approximateWindowCount",
                v
              )
            }
            placeholder="e.g., 50"
            min={0}
          />
          <NumberField
            path="buildingEnvelope.windowsAndDoors.approximateDoorCount"
            label="Approximate Door Count"
            value={data.windowsAndDoors.approximateDoorCount}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.windowsAndDoors.approximateDoorCount",
                v
              )
            }
            placeholder="e.g., 8"
            min={0}
          />
        </div>
      </section>

      {/* Infiltration */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Infiltration
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Air leakage assessment and testing results.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            path="buildingEnvelope.infiltration.visibleGapsCracks"
            label="Visible Gaps/Cracks"
            value={data.infiltration.visibleGapsCracks}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.infiltration.visibleGapsCracks",
                v as GapSeverity | null
              )
            }
            options={GAP_SEVERITY_OPTIONS}
          />
          <SelectField
            path="buildingEnvelope.infiltration.airLeakageAssessment"
            label="Air Leakage Assessment"
            value={data.infiltration.airLeakageAssessment}
            onChange={(v) =>
              updateField(
                "buildingEnvelope.infiltration.airLeakageAssessment",
                v as AirLeakageAssessment | null
              )
            }
            options={AIR_LEAKAGE_OPTIONS}
          />
          <NumberField
            path="buildingEnvelope.infiltration.blowerDoorTestResult"
            label="Blower Door Test Result"
            value={data.infiltration.blowerDoorTestResult}
            onChange={(v) =>
              updateField("buildingEnvelope.infiltration.blowerDoorTestResult", v)
            }
            placeholder="e.g., 2500"
            unit="CFM50"
            min={0}
          />
          <NumberField
            path="buildingEnvelope.infiltration.targetBlowerDoorCfm50"
            label="Target CFM50 (after air sealing)"
            value={data.infiltration.targetBlowerDoorCfm50}
            onChange={(v) =>
              updateField("buildingEnvelope.infiltration.targetBlowerDoorCfm50", v)
            }
            placeholder="e.g., 1500"
            min={0}
          />
          <TextareaField
            path="buildingEnvelope.infiltration.draftyAreasNoted"
            label="Drafty Areas Noted"
            value={data.infiltration.draftyAreasNoted}
            onChange={(v) =>
              updateField("buildingEnvelope.infiltration.draftyAreasNoted", v)
            }
            placeholder="Describe any areas where air infiltration is noticeable..."
            className="sm:col-span-2"
          />
        </div>
      </section>

      {/* Envelope Photos */}
      <section>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          Envelope Photos
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Document walls, windows, roof, and any deficiencies observed.
        </p>
        <MediaManager
          module="buildingEnvelope"
          allowedCategories={["general", "condition", "deficiency"]}
        />
      </section>
    </div>
  );
}
