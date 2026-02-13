"use client";

import { cn } from "@/lib/utils";
import { useAudit } from "@/lib/audit-context";
import type { RefineSection } from "@/lib/audit-types";
import { Sparkles, StickyNote, XCircle } from "lucide-react";

interface RefineSectionConfig {
  id: RefineSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const REFINE_SECTIONS: RefineSectionConfig[] = [
  { id: "recommendedMeasures", label: "Recommended Measures", icon: Sparkles },
  { id: "notes", label: "Notes", icon: StickyNote },
  { id: "declinedMeasures", label: "Declined Measures", icon: XCircle },
];

export function RefineSidebar() {
  const { activeRefineSection, setActiveRefineSection, refineData, engineResult } = useAudit();

  const getCounts = (section: RefineSection): number => {
    switch (section) {
      case "recommendedMeasures": {
        const engineAccepted = engineResult?.ecms.filter((e) => e.accepted).length ?? 0;
        return engineAccepted + refineData.recommendedMeasures.length;
      }
      case "notes":
        return refineData.notes.length;
      case "declinedMeasures":
        return refineData.declinedMeasures.length;
      default:
        return 0;
    }
  };

  return (
    <nav className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-foreground">Refine Audit</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Review and refine your recommendations
        </p>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <ul className="space-y-1 px-2">
          {REFINE_SECTIONS.map((section) => {
            const Icon = section.icon;
            const count = getCounts(section.id);
            const isActive = activeRefineSection === section.id;

            return (
              <li key={section.id}>
                <button
                  onClick={() => setActiveRefineSection(section.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors",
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
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span
                      className={cn(
                        "text-sm font-medium",
                        isActive && "text-primary"
                      )}
                    >
                      {section.label}
                    </span>
                  </div>
                  {count > 0 && (
                    <span
                      className={cn(
                        "text-xs font-medium px-2 py-0.5 rounded-full",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
