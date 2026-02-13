"use client";

import { useAudit } from "@/lib/audit-context";
import { AUDIT_SECTIONS, type AuditSection } from "@/lib/audit-types";
import {
  BuildingMetadata,
  UtilityBaseline,
  BuildingEnvelope,
  HVACSystems,
  LightingSystems,
  PlugLoads,
  DomesticHotWater,
  ControlsAutomation,
  Concerns,
} from "@/components/audit/sections";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const SECTION_COMPONENTS: Record<AuditSection, React.ComponentType> = {
  buildingMetadata: BuildingMetadata,
  utilityBaseline: UtilityBaseline,
  buildingEnvelope: BuildingEnvelope,
  hvacSystems: HVACSystems,
  lightingSystems: LightingSystems,
  plugLoads: PlugLoads,
  domesticHotWater: DomesticHotWater,
  controlsAutomation: ControlsAutomation,
  concerns: Concerns,
};

export function AuditFormContent() {
  const { activeSection, setActiveSection, sectionCompletion } = useAudit();

  const currentSectionIndex = AUDIT_SECTIONS.findIndex(
    (s) => s.id === activeSection
  );
  const currentSection = AUDIT_SECTIONS[currentSectionIndex];
  const prevSection = currentSectionIndex > 0 ? AUDIT_SECTIONS[currentSectionIndex - 1] : null;
  const nextSection =
    currentSectionIndex < AUDIT_SECTIONS.length - 1
      ? AUDIT_SECTIONS[currentSectionIndex + 1]
      : null;

  const SectionComponent = SECTION_COMPONENTS[activeSection];

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="border-b pb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
          <span>
            Section {currentSectionIndex + 1} of {AUDIT_SECTIONS.length}
          </span>
          <span>•</span>
          <span
            className={cn(
              sectionCompletion[activeSection] >= 100
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground"
            )}
          >
            {sectionCompletion[activeSection]}% complete
          </span>
        </div>
        <h2 className="text-2xl font-bold text-foreground">
          {currentSection.label}
        </h2>
        <p className="text-muted-foreground mt-1">{currentSection.description}</p>
      </div>

      {/* Section Content */}
      <div className="min-h-[400px]">
        <SectionComponent />
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-6 border-t">
        {prevSection ? (
          <button
            onClick={() => setActiveSection(prevSection.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium",
              "border border-input bg-background hover:bg-accent transition-colors"
            )}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{prevSection.label}</span>
            <span className="sm:hidden">Previous</span>
          </button>
        ) : (
          <div />
        )}

        {nextSection ? (
          <button
            onClick={() => setActiveSection(nextSection.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium",
              "bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            )}
          >
            <span className="hidden sm:inline">{nextSection.label}</span>
            <span className="sm:hidden">Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium",
              "bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            )}
          >
            Complete Audit
          </button>
        )}
      </div>

      {/* Mobile Section Navigation */}
      <div className="lg:hidden border-t pt-4">
        <label className="text-sm font-medium text-foreground mb-2 block">
          Jump to Section
        </label>
        <select
          value={activeSection}
          onChange={(e) => setActiveSection(e.target.value as AuditSection)}
          className={cn(
            "w-full h-10 px-3 rounded-md border border-input bg-background text-sm",
            "focus:outline-none focus:ring-2 focus:ring-ring"
          )}
        >
          {AUDIT_SECTIONS.map((section, index) => (
            <option key={section.id} value={section.id}>
              {index + 1}. {section.label} ({sectionCompletion[section.id]}%)
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
