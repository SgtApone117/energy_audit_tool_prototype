"use client";

import { useAudit } from "@/lib/audit-context";
import {
  REPORT_SECTIONS,
  getReportSectionIndex,
  getReportSectionId,
  type ReportSectionId,
} from "@/lib/report-sections";
import type { Job } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ReportCoverPage } from "./ReportCoverPage";
import { ReportSectionPage } from "./ReportSectionPage";

interface ReportEditorProps {
  job: Job;
  isPreviewMode: boolean;
  editableClass: string;
}

export function ReportEditor({
  job,
  isPreviewMode,
  editableClass,
}: ReportEditorProps) {
  const { activeReportSection, setActiveReportSection } = useAudit();
  const currentIndex = getReportSectionIndex(activeReportSection);
  const prevSection =
    currentIndex > 0 ? getReportSectionId(currentIndex - 1) : null;
  const nextSection =
    currentIndex < REPORT_SECTIONS.length - 1
      ? getReportSectionId(currentIndex + 1)
      : null;

  const isCover = activeReportSection === "cover";

  return (
    <div className="flex-1 min-w-0 overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Finetune intro */}
        <div className="rounded-xl border border-border/80 bg-muted/20 p-4 shadow-sm">
          <h2 className="text-base font-semibold text-foreground">
            Finetune the report
          </h2>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">
            Sample job tour
          </p>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            This is where you edit the report. Company and auditor info can be
            modified in Settings. Reorder pages by dragging and dropping in the
            sidenav. Use Settings to show or hide pages and elements, and
            View/Print to present or print the report.
          </p>
        </div>

        {/* Warning bar */}
        <div className="flex items-center gap-3 rounded-xl border border-amber-300/70 bg-amber-50/80 dark:bg-amber-950/25 dark:border-amber-700/50 px-4 py-3 text-sm text-amber-800 dark:text-amber-200 shadow-sm">
          <span className="leading-snug">
            Be sure to model this job if it has any unmodeled changes.
          </span>
        </div>

        {/* Current section content */}
        <div className="min-h-[400px]">
          {isCover ? (
            <ReportCoverPage
              job={job}
              isPreviewMode={isPreviewMode}
              editableClass={editableClass}
            />
          ) : (
            <ReportSectionPage
              sectionId={activeReportSection}
              isPreviewMode={isPreviewMode}
              editableClass={editableClass}
            />
          )}
        </div>

        {/* Prev / Next */}
        <div className="flex items-center justify-between pt-6 border-t border-border/80">
          {prevSection ? (
            <button
              type="button"
              onClick={() => setActiveReportSection(prevSection)}
              className="text-sm font-medium text-primary hover:underline flex items-center gap-1.5 py-1"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous: {REPORT_SECTIONS.find((s) => s.id === prevSection)?.label}
            </button>
          ) : (
            <span />
          )}
          {nextSection ? (
            <button
              type="button"
              onClick={() => setActiveReportSection(nextSection)}
              className="text-sm font-medium text-primary hover:underline flex items-center gap-1.5 py-1"
            >
              Next: {REPORT_SECTIONS.find((s) => s.id === nextSection)?.label}
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <span className="text-sm text-muted-foreground">
              Present and Print the report
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
