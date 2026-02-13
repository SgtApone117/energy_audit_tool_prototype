"use client";

import { useMemo } from "react";
import { useAudit } from "@/lib/audit-context";
import type { ECMPriority } from "@/lib/audit-types";
import {
  Plus,
  Sparkles,
  DollarSign,
  Clock,
  Tag,
  Zap,
  Flame,
  ChevronLeft,
  Cpu,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

const priorityColors: Record<ECMPriority, string> = {
  High: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  Medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  Low: "bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-300",
};

export function RecommendedMeasures() {
  const { engineResult, refineData, addRecommendedMeasure, setActiveTab } = useAudit();

  // Get only accepted ECMs from the engine
  const acceptedECMs = useMemo(
    () => engineResult?.ecms.filter((e) => e.accepted) ?? [],
    [engineResult]
  );

  const measures = refineData.recommendedMeasures;

  // Summary of accepted ECMs
  const ecmSummary = useMemo(() => {
    if (acceptedECMs.length === 0) return null;
    return {
      totalSavings: acceptedECMs.reduce((s, e) => s + e.annual_savings_usd, 0),
      totalCost: acceptedECMs.reduce((s, e) => s + e.est_cost, 0),
      totalRebate: acceptedECMs.reduce((s, e) => s + e.est_rebate, 0),
    };
  }, [acceptedECMs]);

  return (
    <div className="space-y-8">
      {/* Engine-generated ECMs (accepted from Recommendations tab) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Engine Recommendations
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {acceptedECMs.length > 0
                ? `${acceptedECMs.length} measure${acceptedECMs.length !== 1 ? "s" : ""} accepted from the CT PSD Recommendation Engine`
                : "Run the recommendation engine to generate measures"}
            </p>
          </div>
          {acceptedECMs.length === 0 && (
            <button
              onClick={() => setActiveTab("recommendations")}
              className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-input hover:bg-accent transition-colors"
            >
              <Cpu className="h-3.5 w-3.5" />
              Go to Engine
            </button>
          )}
        </div>

        {acceptedECMs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
            <Cpu className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-1">
              No engine measures yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-4">
              Go to the Recommendations tab to run the CT PSD engine and accept measures.
            </p>
            <button
              onClick={() => setActiveTab("recommendations")}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Run Recommendation Engine
            </button>
          </div>
        ) : (
          <>
            {/* Quick summary */}
            {ecmSummary && (
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="border rounded-lg p-3 bg-emerald-50/50 dark:bg-emerald-900/10">
                  <div className="text-xs text-muted-foreground">Annual Savings</div>
                  <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                    ${ecmSummary.totalSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </div>
                </div>
                <div className="border rounded-lg p-3">
                  <div className="text-xs text-muted-foreground">Total Cost</div>
                  <div className="text-lg font-bold text-foreground">
                    ${ecmSummary.totalCost.toLocaleString()}
                  </div>
                </div>
                <div className="border rounded-lg p-3">
                  <div className="text-xs text-muted-foreground">Total Rebates</div>
                  <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    ${ecmSummary.totalRebate.toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {acceptedECMs.map((ecm, index) => (
                <div
                  key={ecm.id}
                  className="p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                          #{index + 1}
                        </span>
                        <span
                          className={cn("text-xs font-medium px-2 py-0.5 rounded", priorityColors[ecm.priority])}
                        >
                          {ecm.priority}
                        </span>
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          {ecm.category}
                        </span>
                        <span className="text-sm font-medium text-foreground">
                          {ecm.name}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2 leading-relaxed">
                        {ecm.description}
                      </p>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5" />
                          ${ecm.annual_savings_usd.toLocaleString()}/yr
                        </span>
                        {ecm.annual_savings_kwh > 0 && (
                          <span className="flex items-center gap-1">
                            <Zap className="h-3.5 w-3.5" />
                            {ecm.annual_savings_kwh.toLocaleString()} kWh/yr
                          </span>
                        )}
                        {ecm.annual_savings_therms > 0 && (
                          <span className="flex items-center gap-1">
                            <Flame className="h-3.5 w-3.5" />
                            {ecm.annual_savings_therms} therms/yr
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Tag className="h-3.5 w-3.5" />
                          Cost: ${ecm.est_cost.toLocaleString()} · Rebate: ${ecm.est_rebate.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          Payback: {ecm.payback_yrs >= 999 ? "N/A" : `${ecm.payback_yrs} yrs`}
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* CT reference */}
                  <div className="mt-2 pt-2 border-t text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <Info className="h-3 w-3 flex-shrink-0" />
                    {ecm.ctReference}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Custom / additional measures */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">
            Additional Custom Measures
          </h3>
          <button
            onClick={addRecommendedMeasure}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Measure
          </button>
        </div>
        {measures.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add custom measures not covered by the engine (site-specific recommendations, behavioral changes, etc.).
          </p>
        ) : (
          <div className="space-y-4">
            {measures.map((measure, index) => (
              <div
                key={measure.id}
                className="p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium px-2 py-1 rounded bg-muted text-muted-foreground">
                        #{index + 1}
                      </span>
                      <span className="text-sm font-medium text-foreground truncate">
                        {measure.name || "Untitled Measure"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {measure.category || "No category"} • {measure.description || "No description"}
                    </p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    {measure.estimatedCost !== null && (
                      <div>Est. Cost: ${measure.estimatedCost.toLocaleString()}</div>
                    )}
                    {measure.estimatedSavings !== null && (
                      <div>Est. Savings: ${measure.estimatedSavings.toLocaleString()}/yr</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
