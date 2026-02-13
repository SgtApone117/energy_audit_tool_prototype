"use client";

import { useRef } from "react";
import { useAudit } from "@/lib/audit-context";
import { REPORT_SECTIONS } from "@/lib/report-sections";
import type { Job } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import { Camera, GripVertical } from "lucide-react";

interface ReportCoverPageProps {
  job: Job;
  isPreviewMode: boolean;
  editableClass: string;
}

export function ReportCoverPage({
  job,
  isPreviewMode,
  editableClass,
}: ReportCoverPageProps) {
  const { auditData, reportDraft, updateReportDraft } = useAudit();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cover = reportDraft.coverPage;
  const address = auditData.buildingMetadata?.propertyDetails?.address || job.address;
  const buildingName =
    auditData.buildingMetadata?.propertyDetails?.buildingName || job.businessName;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      updateReportDraft({
        coverPage: { ...cover, coverImageUrl: url },
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          {isPreviewMode && cover.reportTitle
            ? cover.reportTitle
            : "Your Energy Audit"}
        </h1>
        {!isPreviewMode && (
          <input
            type="text"
            value={cover.reportTitle}
            onChange={(e) =>
              updateReportDraft({
                coverPage: { ...cover, reportTitle: e.target.value },
              })
            }
            placeholder="Report title (optional)"
            className={cn("mt-1 w-full max-w-md text-lg font-semibold", editableClass)}
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Client / Auditor info (green box) */}
        <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/90 dark:bg-emerald-950/40 dark:border-emerald-800/80 p-5 space-y-2.5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-200">
            Home
          </p>
          <p className="text-sm font-medium text-foreground">{buildingName}</p>
          <p className="text-sm text-muted-foreground leading-snug">{address}</p>
          <p className="text-sm text-muted-foreground">{job.contactPhone}</p>
          <p className="text-sm text-muted-foreground">{job.contactEmail}</p>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}{" "}
            /{" "}
            {new Date().toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          <div className="pt-3 mt-3 border-t border-emerald-200/80 dark:border-emerald-800/80">
            <p className="text-xs font-medium text-muted-foreground mb-2">Auditor</p>
            {isPreviewMode ? (
              <p className="text-sm text-foreground leading-snug">
                {cover.auditorName || "—"}
                {cover.auditorEmail && ` / ${cover.auditorEmail}`}
                {cover.companyName && ` / ${cover.companyName}`}
              </p>
            ) : (
              <div className="space-y-2">
                <input
                  type="text"
                  value={cover.auditorName}
                  onChange={(e) =>
                    updateReportDraft({
                      coverPage: { ...cover, auditorName: e.target.value },
                    })
                  }
                  placeholder="Auditor name"
                  className={cn("w-full text-sm px-2.5 py-1.5 rounded-md border border-border/80 bg-background", editableClass)}
                />
                <input
                  type="text"
                  value={cover.auditorEmail}
                  onChange={(e) =>
                    updateReportDraft({
                      coverPage: { ...cover, auditorEmail: e.target.value },
                    })
                  }
                  placeholder="Auditor email"
                  className={cn("w-full text-sm px-2.5 py-1.5 rounded-md border border-border/80 bg-background", editableClass)}
                />
                <input
                  type="text"
                  value={cover.companyName}
                  onChange={(e) =>
                    updateReportDraft({
                      coverPage: { ...cover, companyName: e.target.value },
                    })
                  }
                  placeholder="Company"
                  className={cn("w-full text-sm px-2.5 py-1.5 rounded-md border border-border/80 bg-background", editableClass)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Image placeholder + Inside Your Report */}
        <div className="space-y-4">
          {/* Cover image */}
          <div className="rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/20 aspect-[4/3] flex items-center justify-center min-h-[200px] overflow-hidden transition-colors hover:border-muted-foreground/40 hover:bg-muted/30">
            {cover.coverImageUrl ? (
              <div className="relative w-full h-full rounded-xl overflow-hidden">
                <img
                  src={cover.coverImageUrl}
                  alt="Cover"
                  className="w-full h-full object-cover"
                />
                {!isPreviewMode && (
                  <button
                    type="button"
                    onClick={() =>
                      updateReportDraft({
                        coverPage: { ...cover, coverImageUrl: "" },
                      })
                    }
                    className="absolute top-2 right-2 px-2.5 py-1 text-xs font-medium bg-black/70 text-white rounded-md hover:bg-black/90"
                  >
                    Remove
                  </button>
                )}
              </div>
            ) : (
              <label className="flex flex-col items-center gap-3 cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                  disabled={isPreviewMode}
                />
                <div className="rounded-full bg-muted/60 p-4">
                  <Camera className="h-10 w-10" />
                </div>
                <span className="text-sm font-medium">
                  {isPreviewMode ? "No image" : "Add an image"}
                </span>
              </label>
            )}
          </div>

          {/* Inside Your Report nav */}
          <div className="rounded-xl border border-slate-700 bg-slate-800/95 text-slate-100 p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
              Inside Your Report
            </p>
            <ul className="space-y-2">
              {REPORT_SECTIONS.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between text-sm text-slate-200"
                >
                  <span>{s.label}</span>
                  <GripVertical className="h-4 w-4 text-slate-500" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Optional cover intro */}
      <div>
        {isPreviewMode ? (
          cover.introText ? (
            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
              {cover.introText}
            </p>
          ) : null
        ) : (
          <>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1.5">
              Insert text here...
            </label>
            <textarea
              value={cover.introText}
              onChange={(e) =>
                updateReportDraft({
                  coverPage: { ...cover, introText: e.target.value },
                })
              }
              placeholder="Optional intro text for the cover"
              className={cn("w-full min-h-[80px] p-3 text-sm resize-y rounded-lg border border-border/80 bg-background", editableClass)}
            />
          </>
        )}
      </div>
    </div>
  );
}
