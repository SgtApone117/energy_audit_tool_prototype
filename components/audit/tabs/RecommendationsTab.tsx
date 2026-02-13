"use client";

import { useMemo } from "react";
import { useAudit } from "@/lib/audit-context";
import { buildInputSummary } from "@/lib/recommendation-engine";
import { CT_TARGETS } from "@/lib/recommendation-engine";
import { PRIMARY_USE_TYPE_OPTIONS } from "@/lib/ct-psd-constants";
import type { ECMPriority } from "@/lib/audit-types";
import {
  Cpu,
  Play,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  DollarSign,
  Clock,
  Tag,
  Zap,
  Flame,
  Building2,
  Lightbulb,
  Droplets,
  Settings2,
  Plug,
  ChevronRight,
  Check,
  X,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

const priorityColors: Record<ECMPriority, string> = {
  High: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  Medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  Low: "bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-300",
};

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  HVAC: Flame,
  Envelope: Building2,
  Lighting: Lightbulb,
  DHW: Droplets,
  Controls: Settings2,
  "Plug Loads": Plug,
};

export function RecommendationsTab() {
  const {
    auditData,
    engineResult,
    runEngine,
    toggleECMAccepted,
    acceptAllECMs,
    declineAllECMs,
    setActiveTab,
    overallCompletion,
  } = useAudit();

  // Build a live input summary for the readiness panel
  const liveInputSummary = useMemo(() => buildInputSummary(auditData), [auditData]);

  const buildingTypeLabel = useMemo(() => {
    if (!liveInputSummary.buildingType) return "Not set";
    const option = PRIMARY_USE_TYPE_OPTIONS.find((o) => o.value === liveInputSummary.buildingType);
    return option?.label ?? liveInputSummary.buildingType;
  }, [liveInputSummary.buildingType]);

  // Summary stats from engine result
  const summary = useMemo(() => {
    if (!engineResult) return null;
    const accepted = engineResult.ecms.filter((e) => e.accepted);
    return {
      totalECMs: engineResult.ecms.length,
      acceptedCount: accepted.length,
      totalSavings: accepted.reduce((s, e) => s + e.annual_savings_usd, 0),
      totalCost: accepted.reduce((s, e) => s + e.est_cost, 0),
      totalRebate: accepted.reduce((s, e) => s + e.est_rebate, 0),
      totalSavingsKWh: accepted.reduce((s, e) => s + e.annual_savings_kwh, 0),
      totalSavingsTherms: accepted.reduce((s, e) => s + e.annual_savings_therms, 0),
      avgPayback: accepted.length > 0
        ? accepted.reduce((s, e) => s + (e.payback_yrs >= 999 ? 0 : e.payback_yrs), 0) /
          accepted.filter((e) => e.payback_yrs < 999).length || 0
        : 0,
    };
  }, [engineResult]);

  // Readiness checks
  const readiness = useMemo(() => {
    const checks = [
      {
        label: "Building type",
        ok: liveInputSummary.buildingType !== null,
        detail: buildingTypeLabel,
      },
      {
        label: "Square footage",
        ok: (liveInputSummary.sqft ?? 0) > 0,
        detail: liveInputSummary.sqft ? `${liveInputSummary.sqft.toLocaleString()} sq ft` : "Not set",
      },
      {
        label: "Electric utility data",
        ok: liveInputSummary.electricMonths >= 6,
        detail: `${liveInputSummary.electricMonths}/12 months`,
      },
      {
        label: "Fuel utility data",
        ok: liveInputSummary.fuelMonths >= 6,
        detail: `${liveInputSummary.fuelMonths}/12 months`,
      },
      {
        label: "HVAC equipment",
        ok: liveInputSummary.hvacEquipmentCount > 0,
        detail: `${liveInputSummary.hvacEquipmentCount} unit${liveInputSummary.hvacEquipmentCount !== 1 ? "s" : ""}`,
      },
      {
        label: "Lighting zones",
        ok: liveInputSummary.lightingZoneCount > 0,
        detail: `${liveInputSummary.lightingZoneCount} zone${liveInputSummary.lightingZoneCount !== 1 ? "s" : ""}`,
      },
      {
        label: "Envelope data",
        ok: liveInputSummary.envelopeDataPresent,
        detail: liveInputSummary.envelopeDataPresent ? "Present" : "Missing",
      },
      {
        label: "DHW data",
        ok: liveInputSummary.dhwDataPresent,
        detail: liveInputSummary.dhwDataPresent ? "Present" : "Missing",
      },
    ];
    const readyCount = checks.filter((c) => c.ok).length;
    return { checks, readyCount, total: checks.length };
  }, [liveInputSummary, buildingTypeLabel]);

  const canRun = readiness.readyCount >= 3; // need at least 3 data points to be useful

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
            <Cpu className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              CT PSD Recommendation Engine
            </h1>
            <p className="text-sm text-muted-foreground">
              Generates Energy Conservation Measures using Connecticut 2026 PSD standards for small businesses
            </p>
          </div>
        </div>
      </div>

      {/* Input Readiness Panel */}
      <div className="border rounded-lg bg-card overflow-hidden">
        <div className="px-5 py-4 border-b bg-muted/30">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Input Data Readiness</h2>
            <div className="flex items-center gap-2">
              <div className="text-xs text-muted-foreground">
                {readiness.readyCount}/{readiness.total} ready
              </div>
              <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${(readiness.readyCount / readiness.total) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border">
          {readiness.checks.map((check) => (
            <div key={check.label} className="bg-card px-4 py-3">
              <div className="flex items-center gap-2 mb-1">
                {check.ok ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                )}
                <span className="text-xs font-medium text-foreground truncate">{check.label}</span>
              </div>
              <p className={cn("text-xs truncate", check.ok ? "text-muted-foreground" : "text-amber-600 dark:text-amber-400")}>
                {check.detail}
              </p>
            </div>
          ))}
        </div>
        {!canRun && (
          <div className="px-5 py-3 bg-amber-50 dark:bg-amber-900/10 border-t text-xs text-amber-700 dark:text-amber-400 flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
            Fill in more input data (at least building type, sqft, and utility data) before running the engine.
            <button
              onClick={() => setActiveTab("input")}
              className="ml-auto flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Go to Input <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* CT PSD Standards Reference */}
      <div className="border rounded-lg bg-card overflow-hidden">
        <div className="px-5 py-3 border-b bg-muted/30">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Info className="h-4 w-4 text-primary" />
            CT PSD 2026 Target Standards Applied
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-border text-xs">
          <TargetCard label="Split AC/HP" value={`${CT_TARGETS.SEER2_SPLIT} SEER2`} />
          <TargetCard label="Package AC/HP" value={`${CT_TARGETS.SEER2_PACKAGE} SEER2`} />
          <TargetCard label="HP Heating" value={`${CT_TARGETS.HSPF2} HSPF2`} />
          <TargetCard label="Gas Boiler" value={`${CT_TARGETS.AFUE_BOILER}% AFUE`} />
          <TargetCard label="Gas Furnace" value={`${CT_TARGETS.AFUE_FURNACE}% AFUE`} />
          <TargetCard label="Attic Insulation" value={`R-${CT_TARGETS.ATTIC_R_VALUE}`} />
          <TargetCard label="Wall Insulation" value={`R-${CT_TARGETS.WALL_R_VALUE}`} />
          <TargetCard label="HPWH" value={`EF ${CT_TARGETS.HPWH_EF}`} />
        </div>
        {liveInputSummary.psdOperatingHours && (
          <div className="px-5 py-2 border-t bg-muted/20 text-xs text-muted-foreground">
            PSD Operating Hours ({buildingTypeLabel}): <span className="font-medium text-foreground">{liveInputSummary.psdOperatingHours.toLocaleString()} hrs/yr</span>
          </div>
        )}
      </div>

      {/* Generate Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={runEngine}
          disabled={!canRun}
          className={cn(
            "flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg transition-all",
            canRun
              ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          )}
        >
          {engineResult ? (
            <>
              <RefreshCw className="h-4 w-4" />
              Re-run Engine
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Generate Recommendations
            </>
          )}
        </button>
        {engineResult && (
          <span className="text-xs text-muted-foreground">
            Last run: {new Date(engineResult.ranAt).toLocaleTimeString()} — {engineResult.ecms.length} measure{engineResult.ecms.length !== 1 ? "s" : ""} generated
          </span>
        )}
      </div>

      {/* Results */}
      {engineResult && (
        <>
          {/* Summary Dashboard */}
          {summary && summary.acceptedCount > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <SummaryCard
                label="Accepted Measures"
                value={`${summary.acceptedCount}`}
                sublabel={`of ${summary.totalECMs} total`}
                icon={CheckCircle2}
                color="text-emerald-600"
              />
              <SummaryCard
                label="Annual Savings"
                value={`$${summary.totalSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                sublabel="/year"
                icon={DollarSign}
                color="text-emerald-600"
              />
              <SummaryCard
                label="Total Cost"
                value={`$${summary.totalCost.toLocaleString()}`}
                sublabel={`Rebate: $${summary.totalRebate.toLocaleString()}`}
                icon={Tag}
                color="text-blue-600"
              />
              <SummaryCard
                label="kWh Savings"
                value={`${summary.totalSavingsKWh.toLocaleString()}`}
                sublabel="kWh/year"
                icon={Zap}
                color="text-yellow-600"
              />
              <SummaryCard
                label="Avg Payback"
                value={summary.avgPayback > 0 ? `${summary.avgPayback.toFixed(1)}` : "—"}
                sublabel="years"
                icon={Clock}
                color="text-purple-600"
              />
            </div>
          )}

          {/* Bulk actions */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              Generated Measures ({engineResult.ecms.length})
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={acceptAllECMs}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
              >
                <Check className="h-3 w-3" />
                Accept All
              </button>
              <button
                onClick={declineAllECMs}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <X className="h-3 w-3" />
                Decline All
              </button>
            </div>
          </div>

          {/* ECM Cards */}
          {engineResult.ecms.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed rounded-lg">
              <Cpu className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">
                No measures generated
              </h3>
              <p className="text-sm text-muted-foreground max-w-md">
                The engine found no upgrades needed based on the current input data and CT PSD 2026 standards. All systems may already meet target efficiencies.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {engineResult.ecms.map((ecm, index) => {
                const CategoryIcon = categoryIcons[ecm.category] ?? Zap;
                return (
                  <div
                    key={ecm.id}
                    className={cn(
                      "border rounded-lg bg-card transition-all",
                      ecm.accepted
                        ? "border-emerald-200 dark:border-emerald-800/60 shadow-sm"
                        : "border-border opacity-60"
                    )}
                  >
                    <div className="p-4">
                      <div className="flex items-start gap-4">
                        {/* Accept/Decline toggle */}
                        <button
                          onClick={() => toggleECMAccepted(ecm.id)}
                          className={cn(
                            "mt-0.5 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                            ecm.accepted
                              ? "bg-emerald-100 text-emerald-600 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-400"
                              : "bg-muted text-muted-foreground hover:bg-red-100 hover:text-red-600"
                          )}
                          title={ecm.accepted ? "Click to decline" : "Click to accept"}
                        >
                          {ecm.accepted ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                        </button>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-muted text-muted-foreground">
                              #{index + 1}
                            </span>
                            <span className={cn("text-xs font-semibold px-2 py-0.5 rounded", priorityColors[ecm.priority])}>
                              {ecm.priority} Priority
                            </span>
                            <span className="flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                              <CategoryIcon className="h-3 w-3" />
                              {ecm.category}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold text-foreground mb-1">
                            {ecm.name}
                          </h3>
                          <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                            {ecm.description}
                          </p>

                          {/* Metrics row */}
                          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
                            <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                              <DollarSign className="h-3.5 w-3.5" />
                              ${ecm.annual_savings_usd.toLocaleString()}/yr
                            </span>
                            {ecm.annual_savings_kwh > 0 && (
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <Zap className="h-3.5 w-3.5" />
                                {ecm.annual_savings_kwh.toLocaleString()} kWh/yr
                              </span>
                            )}
                            {ecm.annual_savings_therms > 0 && (
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <Flame className="h-3.5 w-3.5" />
                                {ecm.annual_savings_therms.toLocaleString()} therms/yr
                              </span>
                            )}
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Tag className="h-3.5 w-3.5" />
                              Cost: ${ecm.est_cost.toLocaleString()} · Rebate: ${ecm.est_rebate.toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Clock className="h-3.5 w-3.5" />
                              Payback: {ecm.payback_yrs >= 999 ? "N/A" : `${ecm.payback_yrs} yrs`}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CT PSD Reference footer */}
                    <div className="px-4 py-2 border-t bg-muted/20 text-[11px] text-muted-foreground flex items-center gap-1.5">
                      <Info className="h-3 w-3 flex-shrink-0" />
                      {ecm.ctReference}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Proceed to Refine */}
          {summary && summary.acceptedCount > 0 && (
            <div className="flex items-center justify-between pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{summary.acceptedCount} measure{summary.acceptedCount !== 1 ? "s" : ""}</span> accepted for refinement
              </p>
              <button
                onClick={() => setActiveTab("refine")}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
              >
                Continue to Refine
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── Helper components ──

function TargetCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-4 py-2.5">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold text-foreground">{value}</div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sublabel,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <div className="border rounded-lg bg-card p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn("h-4 w-4", color)} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="text-xl font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{sublabel}</div>
    </div>
  );
}
