"use client";

import { useAudit } from "@/lib/audit-context";
import { REPORT_SECTIONS, type ReportSectionId } from "@/lib/report-sections";
import { cn } from "@/lib/utils";
import { FileText } from "lucide-react";

export function ReportSidebar() {
  const { activeReportSection, setActiveReportSection } = useAudit();

  return (
    <nav className="flex flex-col h-full" aria-label="Report sections">
      <div className="p-4 border-b border-border/80">
        <h2 className="font-semibold text-foreground text-sm tracking-tight">
          Report
        </h2>
        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
          Edit each section of your energy audit report
        </p>
      </div>
      <ul className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
        {REPORT_SECTIONS.map((section, index) => {
          const isActive = activeReportSection === section.id;
          return (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => setActiveReportSection(section.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-150",
                  isActive
                    ? "bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200 border border-amber-500/30"
                    : "hover:bg-muted/70 text-foreground border border-transparent"
                )}
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-medium bg-muted/80 text-muted-foreground">
                  {index + 1}
                </span>
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="text-sm font-medium truncate">{section.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
