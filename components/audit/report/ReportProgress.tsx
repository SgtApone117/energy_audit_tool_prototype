"use client";

import { useAudit } from "@/lib/audit-context";
import { REPORT_SECTIONS } from "@/lib/report-sections";
import { FileStack } from "lucide-react";

export function ReportProgress() {
  const { activeReportSection } = useAudit();
  const currentIndex =
    REPORT_SECTIONS.findIndex((s) => s.id === activeReportSection) + 1;
  const total = REPORT_SECTIONS.length;

  return (
    <div className="p-5 border-l border-border/80 bg-card flex flex-col items-center justify-start gap-3 min-w-[5rem]">
      <div className="rounded-lg bg-muted/50 p-2.5">
        <FileStack className="h-7 w-7 text-muted-foreground" />
      </div>
      <div className="text-2xl font-bold text-foreground tabular-nums leading-none">
        {currentIndex}
        <span className="text-muted-foreground font-normal">/{total}</span>
      </div>
      <p className="text-xs text-muted-foreground text-center leading-tight">
        Page {currentIndex} of {total}
      </p>
    </div>
  );
}
