"use client";

import { cn } from "@/lib/utils";
import { useAudit } from "@/lib/audit-context";
import { AUDIT_SECTIONS, type AuditSection } from "@/lib/audit-types";
import {
  Building2,
  Layers,
  Thermometer,
  Lightbulb,
  Plug,
  Droplet,
  Settings2,
  CheckCircle2,
  Receipt,
  AlertCircle,
} from "lucide-react";

const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "building-2": Building2,
  receipt: Receipt,
  layers: Layers,
  thermometer: Thermometer,
  lightbulb: Lightbulb,
  plug: Plug,
  droplet: Droplet,
  "settings-2": Settings2,
  "alert-circle": AlertCircle,
};

export function AuditSidebar() {
  const { activeSection, setActiveSection, sectionCompletion } = useAudit();

  return (
    <nav className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-foreground">Audit Sections</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Complete each section to finish the audit
        </p>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <ul className="space-y-1 px-2">
          {AUDIT_SECTIONS.map((section) => {
            const Icon = SECTION_ICONS[section.icon] || Building2;
            const completion = sectionCompletion[section.id];
            const isActive = activeSection === section.id;
            const isComplete = completion >= 100;

            return (
              <li key={section.id}>
                <button
                  onClick={() => setActiveSection(section.id)}
                  className={cn(
                    "w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-accent text-foreground"
                  )}
                >
                  <div
                    className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : isComplete
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "text-sm font-medium truncate",
                          isActive && "text-primary"
                        )}
                      >
                        {section.label}
                      </span>
                      <span
                        className={cn(
                          "text-xs tabular-nums",
                          isComplete
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground"
                        )}
                      >
                        {completion}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-300",
                          isComplete
                            ? "bg-emerald-500"
                            : completion > 0
                            ? "bg-primary"
                            : "bg-transparent"
                        )}
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="p-4 border-t">
        <OverallProgress />
      </div>
    </nav>
  );
}

function OverallProgress() {
  const { sectionCompletion, overallCompletion } = useAudit();

  const overall = overallCompletion;
  const completedSections = Object.values(sectionCompletion).filter((s) => s >= 100).length;
  const totalSections = Object.keys(sectionCompletion).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Overall Progress</span>
        <span className="font-medium text-foreground">{overall}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            overall >= 100
              ? "bg-emerald-500"
              : overall > 50
              ? "bg-primary"
              : overall > 0
              ? "bg-amber-500"
              : "bg-transparent"
          )}
          style={{ width: `${overall}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {completedSections} of {totalSections} sections complete
      </p>
    </div>
  );
}
