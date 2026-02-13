"use client";

import { useMemo } from "react";
import { Trash2 } from "lucide-react";
import { useAudit } from "@/lib/audit-context";
import {
  getDerivedReportContent,
  getReportEcmsAndMeasures,
} from "@/lib/report-content-helpers";
import type { ReportSectionId } from "@/lib/report-sections";
import { REPORT_SECTIONS } from "@/lib/report-sections";
import { cn } from "@/lib/utils";
import { EnergyUseCharts } from "./EnergyUseCharts";

interface ReportSectionPageProps {
  sectionId: ReportSectionId;
  isPreviewMode: boolean;
  editableClass: string;
}

function getDefaultTitle(sectionId: ReportSectionId): string {
  const config = REPORT_SECTIONS.find((s) => s.id === sectionId);
  return config?.label ?? sectionId;
}

export function ReportSectionPage({
  sectionId,
  isPreviewMode,
  editableClass,
}: ReportSectionPageProps) {
  const {
    auditData,
    refineData,
    reportDraft,
    updateReportDraft,
    addConcern,
    removeConcern,
    updateConcern,
  } = useAudit();

  const { ecms, customMeasures } = useMemo(
    () => getReportEcmsAndMeasures(auditData, refineData),
    [auditData, refineData]
  );

  const derived = useMemo(
    () => getDerivedReportContent(sectionId, auditData, ecms, customMeasures),
    [sectionId, auditData, ecms, customMeasures]
  );

  const draftContent = reportDraft.reportSectionContent[sectionId];
  const content =
    draftContent ?? {
      title: derived.title,
      body: derived.body,
    };

  const updateSection = (field: "title" | "body", value: string) => {
    updateReportDraft({
      reportSectionContent: {
        ...reportDraft.reportSectionContent,
        [sectionId]: { ...content, [field]: value },
      },
    });
  };

  const isEnergyUseSection = sectionId === "energyUse";
  const isConcernsSection = sectionId === "concerns";
  const sectionTitle = isEnergyUseSection ? "Energy Use" : content.title || getDefaultTitle(sectionId);

  // Special layout for Concerns section: narrative text on the left and
  // individual concern cards on the right, similar to the reference screenshot.
  if (isConcernsSection) {
    const concerns = auditData.concerns?.entries ?? [];

    return (
      <section className="space-y-5">
        <h2 className="text-xl font-semibold text-foreground border-b border-border/60 pb-2">
          {sectionTitle}
        </h2>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)]">
          {/* Left: editable narrative / intro text */}
          <div>
            {!isPreviewMode && (
              <div className="mb-4">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Section title
                </label>
                <input
                  type="text"
                  value={content.title}
                  onChange={(e) => updateSection("title", e.target.value)}
                  placeholder="Click to Edit Title"
                  className={cn(
                    "w-full text-lg font-semibold bg-transparent border-0 focus:ring-0 placeholder:text-muted-foreground/60",
                    editableClass
                  )}
                />
              </div>
            )}
            <div>
              {!isPreviewMode && (
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Overview / notes
                </label>
              )}
              {isPreviewMode ? (
                content.body ? (
                  <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                    {content.body}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    No narrative content yet.
                  </p>
                )
              ) : (
                <textarea
                  value={content.body}
                  onChange={(e) => updateSection("body", e.target.value)}
                  placeholder="Insert text here..."
                  className={cn(
                    "w-full min-h-[180px] p-4 text-sm resize-y rounded-lg border border-border/80 bg-background placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary",
                    !editableClass && "border-input"
                  )}
                />
              )}
            </div>
          </div>

          {/* Right: concern cards */}
          <div className="rounded-xl border border-border/80 bg-muted/20 p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground mb-2">
              Concerns
            </h3>
            {concerns.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                No concerns documented yet. Add concerns observed during the audit.
              </p>
            ) : (
              <div className="space-y-3 mt-2">
                {concerns.map((concern) => (
                  <div
                    key={concern.id}
                    className="relative rounded-lg border border-border/80 bg-background p-3 shadow-sm"
                  >
                    {!isPreviewMode && (
                      <button
                        type="button"
                        onClick={() => removeConcern(concern.id)}
                        className="absolute right-2 top-2 text-muted-foreground hover:text-destructive"
                        aria-label="Remove concern"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    {isPreviewMode ? (
                      <>
                        {concern.summary && (
                          <h4 className="text-sm font-semibold text-foreground pr-6">
                            {concern.summary}
                          </h4>
                        )}
                        {concern.detail && (
                          <p className="mt-1 text-sm text-foreground whitespace-pre-wrap">
                            {concern.detail}
                          </p>
                        )}
                        {!concern.summary && !concern.detail && (
                          <p className="text-sm text-muted-foreground italic">
                            Empty concern entry.
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="space-y-2 pr-6">
                        <input
                          type="text"
                          value={concern.summary}
                          onChange={(e) =>
                            updateConcern(concern.id, "summary", e.target.value)
                          }
                          placeholder="Click to Edit Title"
                          className={cn(
                            "w-full text-sm font-semibold bg-transparent border-0 focus:ring-0 placeholder:text-muted-foreground/60",
                            editableClass
                          )}
                        />
                        <textarea
                          value={concern.detail}
                          onChange={(e) =>
                            updateConcern(concern.id, "detail", e.target.value)
                          }
                          placeholder="Click to Edit"
                          className={cn(
                            "w-full min-h-[80px] text-sm resize-y rounded-md border border-border/80 bg-background px-2.5 py-2 placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary",
                            !editableClass && "border-input"
                          )}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!isPreviewMode && (
              <button
                type="button"
                onClick={addConcern}
                className="mt-4 w-full rounded-md border border-amber-300/80 bg-amber-50/90 text-sm font-medium text-amber-900 py-2.5 text-center hover:bg-amber-100 transition-colors"
              >
                Add a concern
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      {/* Energy Use: fixed title at start (non-editable), then charts */}
      {isEnergyUseSection && (
        <h2 className="text-xl font-semibold text-foreground border-b border-border/60 pb-2">
          Energy Use
        </h2>
      )}
      {isEnergyUseSection && (
        <EnergyUseCharts auditData={auditData} className="mb-6" />
      )}
      {!isEnergyUseSection &&
        (isPreviewMode ? (
          <>
            <h2 className="text-xl font-semibold text-foreground border-b border-border/60 pb-2">
              {sectionTitle}
            </h2>
            {content.body ? (
              <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                {content.body}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No content yet.
              </p>
            )}
          </>
        ) : (
          <>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
                Section title
              </label>
              <input
                type="text"
                value={content.title}
                onChange={(e) => updateSection("title", e.target.value)}
                placeholder="Click to Edit Title"
                className={cn(
                  "w-full text-xl font-semibold bg-transparent border-0 focus:ring-0 placeholder:text-muted-foreground/60",
                  editableClass
                )}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
                Content
              </label>
              <textarea
                value={content.body}
                onChange={(e) => updateSection("body", e.target.value)}
                placeholder="Insert text here..."
                className={cn(
                  "w-full min-h-[140px] p-4 text-sm resize-y rounded-lg border border-border/80 bg-background placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary",
                  !editableClass && "border-input"
                )}
              />
            </div>
          </>
        ))}
    </section>
  );
}
