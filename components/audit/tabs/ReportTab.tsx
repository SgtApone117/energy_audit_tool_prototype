"use client";

import { useMemo, useState, useCallback } from "react";
import { useAudit } from "@/lib/audit-context";
import { runRecommendationEngine } from "@/lib/recommendation-engine";
import type { AuditData, ECM, Measure } from "@/lib/audit-types";
import type { Job } from "@/lib/sample-data";
import { calculateEUI, getBenchmark, getEUIPerformanceRating } from "@/lib/eui-calculator";
import { generateFinalPdf } from "@/lib/pdf-report-generator";
import { EnergyUseCharts } from "@/components/audit/report/EnergyUseCharts";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, AreaChart, Area, LineChart,
  Line, ReferenceLine,
} from "recharts";
import {
  Download,
  Sparkles,
  Loader2,
  Building2,
  Zap,
  Flame,
  DollarSign,
  TrendingDown,
  Gauge,
  AlertTriangle,
  Lightbulb,
  ThermometerSun,
  Wind,
  Droplets,
  Monitor,
  Settings,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// ─── Helpers ────────────────────────────────────────────────────────
function fmt$(v: number | null | undefined): string {
  if (v == null) return "—";
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}
function fmtN(v: number | null | undefined, d = 0): string {
  if (v == null) return "—";
  return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function cap(s: string | null | undefined): string {
  if (!s) return "—";
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const CHART_COLORS = {
  electric: "#3b82f6",
  fuel: "#f97316",
  green: "#10b981",
  amber: "#f59e0b",
  red: "#ef4444",
  slate: "#94a3b8",
  primary: "#10b981",
};
const PRIORITY_COLORS: Record<string, string> = { High: CHART_COLORS.green, Medium: CHART_COLORS.amber, Low: CHART_COLORS.slate };

function buildAuditSummaryText(
  auditData: AuditData,
  ecms: ECM[],
  customMeasures: Measure[],
  euiResult: ReturnType<typeof calculateEUI>
): string {
  const meta = auditData.buildingMetadata;
  const lines: string[] = [];

  lines.push(`Building: ${meta?.propertyDetails?.buildingName ?? "Unknown"}`);
  lines.push(`Address: ${meta?.propertyDetails?.address ?? "Unknown"}`);
  if (meta?.propertyDetails?.yearBuilt) lines.push(`Year Built: ${meta.propertyDetails.yearBuilt}`);
  if (meta?.dimensions?.totalGrossSqFt) lines.push(`Floor Area: ${meta.dimensions.totalGrossSqFt.toLocaleString()} sq ft`);
  if (meta?.propertyDetails?.occupancyType) lines.push(`Type: ${cap(meta.propertyDetails.occupancyType)}`);
  if (meta?.occupancyPatterns?.averageHeadcount) lines.push(`Occupants: ~${meta.occupancyPatterns.averageHeadcount}`);

  if (euiResult.siteEUI != null) lines.push(`Site EUI: ${euiResult.siteEUI} kBtu/sf/yr`);
  if (euiResult.sourceEUI != null) lines.push(`Source EUI: ${euiResult.sourceEUI} kBtu/sf/yr`);
  if (euiResult.totalUtilityCost) lines.push(`Annual Utility Cost: ${fmt$(euiResult.totalUtilityCost)}`);
  if (euiResult.annualElectricCost) lines.push(`Annual Electric Cost: ${fmt$(euiResult.annualElectricCost)}`);
  if (euiResult.annualFuelCost) lines.push(`Annual Fuel Cost: ${fmt$(euiResult.annualFuelCost)}`);

  const benchmark = getBenchmark(meta?.propertyDetails?.occupancyType ?? null);
  if (benchmark && euiResult.siteEUI != null) {
    const rating = getEUIPerformanceRating(euiResult.siteEUI, meta?.propertyDetails?.occupancyType ?? null);
    lines.push(`EUI Benchmark (${benchmark.occupancyType} median): ${benchmark.median} kBtu/sf/yr — this building is ${rating ?? "unrated"}`);
  }

  const concerns = auditData.concerns?.entries ?? [];
  if (concerns.length > 0) {
    lines.push(`\nConcerns (${concerns.length}):`);
    concerns.forEach((c) => lines.push(`  - ${c.summary}${c.detail ? ": " + c.detail : ""}`));
  }

  const totalSavings = ecms.reduce((s, e) => s + e.annual_savings_usd, 0) + customMeasures.reduce((s, m) => s + (m.estimatedSavings ?? 0), 0);
  const totalCost = ecms.reduce((s, e) => s + e.est_cost, 0) + customMeasures.reduce((s, m) => s + (m.estimatedCost ?? 0), 0);
  const totalRebate = ecms.reduce((s, e) => s + e.est_rebate, 0);

  if (ecms.length > 0 || customMeasures.length > 0) {
    lines.push(`\nRecommended Measures (${ecms.length + customMeasures.length}):`);
    ecms.forEach((e) => lines.push(`  - ${e.name}: ${fmt$(e.annual_savings_usd)}/yr savings, ${fmt$(e.est_cost)} cost, ${e.payback_yrs >= 999 ? "N/A" : e.payback_yrs.toFixed(1) + " yr"} payback (${e.priority})`));
    customMeasures.forEach((m) => lines.push(`  - ${m.name}: ${fmt$(m.estimatedSavings)}/yr savings, ${fmt$(m.estimatedCost)} cost`));
    lines.push(`\nTotal Annual Savings: ${fmt$(totalSavings)}`);
    lines.push(`Total Cost: ${fmt$(totalCost)}, Rebates: ${fmt$(totalRebate)}, Net: ${fmt$(totalCost - totalRebate)}`);
  }

  const hvac = auditData.hvacSystems;
  if (hvac?.efficiencyRatings?.seerRating) lines.push(`\nHVAC SEER: ${hvac.efficiencyRatings.seerRating}`);
  if (hvac?.efficiencyRatings?.afueRating) lines.push(`HVAC AFUE: ${hvac.efficiencyRatings.afueRating}%`);
  if (hvac?.maintenanceCondition?.filterCondition) lines.push(`Filter Condition: ${cap(hvac.maintenanceCondition.filterCondition)}`);

  const envelope = auditData.buildingEnvelope;
  if (envelope?.wallsAndRoof?.roofRValue != null) lines.push(`Roof R-Value: ${envelope.wallsAndRoof.roofRValue}`);
  if (envelope?.wallsAndRoof?.wallRValue != null) lines.push(`Wall R-Value: ${envelope.wallsAndRoof.wallRValue}`);
  if (envelope?.infiltration?.airLeakageAssessment) lines.push(`Air Leakage: ${cap(envelope.infiltration.airLeakageAssessment)}`);

  return lines.join("\n");
}

// ─── Sub-components ─────────────────────────────────────────────────

function SectionCard({ title, icon: Icon, children, defaultOpen = true }: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>
      {open && <div className="px-5 pb-5 pt-1">{children}</div>}
    </div>
  );
}

function MetricCard({ label, value, sub, icon: Icon, accent = false }: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <div className={`rounded-lg border p-4 ${accent ? "bg-primary/5 border-primary/20" : "bg-card border-border"}`}>
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`h-4 w-4 ${accent ? "text-primary" : "text-muted-foreground"}`} />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
      <div className={`text-xl font-bold ${accent ? "text-primary" : "text-foreground"}`}>{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function DataTable({ headers, rows, highlightLast = false }: {
  headers: string[];
  rows: string[][];
  highlightLast?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/60">
            {headers.map((h) => (
              <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, i) => (
            <tr key={i} className={`${highlightLast && i === rows.length - 1 ? "bg-primary/5 font-semibold" : i % 2 === 0 ? "bg-card" : "bg-muted/20"}`}>
              {row.map((cell, j) => (
                <td key={j} className={`px-3 py-2 ${j === 0 ? "font-medium text-foreground" : "text-muted-foreground"}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────

interface ReportTabProps {
  job: Job;
}

export function ReportTab({ job }: ReportTabProps) {
  const { auditData, refineData } = useAudit();
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const ecms = useMemo(() => runRecommendationEngine(auditData), [auditData]);
  const customMeasures = refineData.recommendedMeasures;

  const sqft = auditData.buildingMetadata?.dimensions?.totalGrossSqFt ?? null;
  const euiResult = useMemo(() => calculateEUI(auditData.utilityBaseline, sqft), [auditData.utilityBaseline, sqft]);

  const totalSavings = ecms.reduce((s, e) => s + e.annual_savings_usd, 0) + customMeasures.reduce((s, m) => s + (m.estimatedSavings ?? 0), 0);
  const totalCost = ecms.reduce((s, e) => s + e.est_cost, 0) + customMeasures.reduce((s, m) => s + (m.estimatedCost ?? 0), 0);
  const totalRebate = ecms.reduce((s, e) => s + e.est_rebate, 0);
  const netCost = totalCost - totalRebate;
  const paybackOverall = totalSavings > 0 ? netCost / totalSavings : 0;

  const buildingName = auditData.buildingMetadata?.propertyDetails?.buildingName || job.businessName || "Building";
  const address = auditData.buildingMetadata?.propertyDetails?.address || job.address || "";

  // ─── Preliminary Report ───
  const handleGenerateSummary = useCallback(async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const summaryText = buildAuditSummaryText(auditData, ecms, customMeasures, euiResult);
      const res = await fetch("/api/generate-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auditSummary: summaryText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate summary");
      setAiSummary(data.summary);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "Failed to generate summary");
    } finally {
      setAiLoading(false);
    }
  }, [auditData, ecms, customMeasures, euiResult]);

  // ─── PDF Export ───
  const handleDownloadPdf = useCallback(() => {
    generateFinalPdf({
      auditData,
      ecms,
      customMeasures,
      buildingName,
      jobAddress: address,
      aiSummary,
    });
  }, [auditData, ecms, customMeasures, buildingName, address, aiSummary]);

  // ─── Data prep ───
  const meta = auditData.buildingMetadata;
  const envelope = auditData.buildingEnvelope;
  const hvac = auditData.hvacSystems;
  const lighting = auditData.lightingSystems;
  const plugs = auditData.plugLoads;
  const dhw = auditData.domesticHotWater;
  const controls = auditData.controlsAutomation;
  const concerns = auditData.concerns?.entries ?? [];

  const elec = auditData.utilityBaseline.electricity ?? [];
  const gas = auditData.utilityBaseline.gas ?? [];

  const MONTH_ORDER = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const utilityRows = useMemo(() => {
    const months = new Set<string>();
    elec.forEach((e) => { if (e.month) months.add(e.month); });
    gas.forEach((g) => { if (g.month) months.add(g.month); });
    const sorted = [...months].sort((a, b) => MONTH_ORDER.indexOf(a) - MONTH_ORDER.indexOf(b));
    let totE = 0, totEC = 0, totG = 0, totGC = 0;
    const rows = sorted.map((month) => {
      const eE = elec.find((e) => e.month === month);
      const gE = gas.find((g) => g.month === month);
      const ek = eE?.usage ?? 0, ec = eE?.cost ?? 0, gu = gE?.usage ?? 0, gc = gE?.cost ?? 0;
      totE += ek; totEC += ec; totG += gu; totGC += gc;
      return [month.slice(0, 3), ek ? fmtN(ek) : "—", ec ? fmt$(ec) : "—", gu ? fmtN(gu) : "—", gc ? fmt$(gc) : "—"];
    });
    rows.push(["TOTAL", fmtN(totE), fmt$(totEC), fmtN(totG), fmt$(totGC)]);
    return rows;
  }, [elec, gas]);

  const benchmark = getBenchmark(meta?.propertyDetails?.occupancyType ?? null);
  const rating = euiResult.siteEUI != null ? getEUIPerformanceRating(euiResult.siteEUI, meta?.propertyDetails?.occupancyType ?? null) : null;

  return (
    <main className="flex-1 overflow-y-auto bg-muted/30">
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">

        {/* ─── Header Bar ─── */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Final Audit Report</h1>
            <p className="text-sm text-muted-foreground">{buildingName} &mdash; {address}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleGenerateSummary}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50 transition-colors"
            >
              {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {aiLoading ? "Generating..." : aiSummary ? "Regenerate Summary" : "Preliminary Report"}
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </button>
          </div>
        </div>

        {/* ─── Preliminary Report ─── */}
        <SectionCard title="Preliminary Report" icon={Sparkles} defaultOpen={true}>
          {aiError && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm px-4 py-3 mb-3">
              {aiError}
            </div>
          )}
          {aiSummary ? (
            <div className="space-y-3">
              <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed whitespace-pre-line">
                {aiSummary}
              </div>
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                <strong>Disclaimer:</strong> This is a preliminary report. All values, findings, and recommendations presented are subject to change and are not indicative of the final audit report.
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Sparkles className="h-8 w-8 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Click <strong>&quot;Preliminary Report&quot;</strong> to generate a concise professional summary of this report.</p>
            </div>
          )}
        </SectionCard>

        {/* ─── Key Metrics ─── */}
        <SectionCard title="Key Metrics" icon={Gauge} defaultOpen={true}>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <MetricCard icon={Gauge} label="Site EUI" value={euiResult.siteEUI != null ? `${euiResult.siteEUI}` : "—"} sub="kBtu/sf/yr" accent />
            <MetricCard icon={Gauge} label="Source EUI" value={euiResult.sourceEUI != null ? `${euiResult.sourceEUI}` : "—"} sub="kBtu/sf/yr" />
            <MetricCard icon={DollarSign} label="Annual Utility Cost" value={fmt$(euiResult.totalUtilityCost)} sub="per year" accent />
            <MetricCard icon={Zap} label="Electric Cost" value={fmt$(euiResult.annualElectricCost)} sub={euiResult.annualElectricKWh ? `${fmtN(euiResult.annualElectricKWh)} kWh` : ""} />
            <MetricCard icon={Flame} label="Fuel Cost" value={fmt$(euiResult.annualFuelCost)} sub="per year" />
            <MetricCard icon={TrendingDown} label="Potential Savings" value={fmt$(totalSavings)} sub="per year" accent />
            <MetricCard icon={DollarSign} label="Net Investment" value={fmt$(netCost)} sub={`${paybackOverall.toFixed(1)} yr payback`} />
            <MetricCard icon={Lightbulb} label="Measures" value={`${ecms.length + customMeasures.length}`} sub="recommendations" />
          </div>
          {/* Cost Breakdown Donut + Savings Opportunity Bar */}
          {(euiResult.annualElectricCost || euiResult.annualFuelCost || totalSavings > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
              {/* Cost Breakdown Donut */}
              {(euiResult.annualElectricCost || euiResult.annualFuelCost) && (() => {
                const costDonutData = [
                  ...(euiResult.annualElectricCost ? [{ name: "Electric", value: euiResult.annualElectricCost, fill: CHART_COLORS.electric }] : []),
                  ...(euiResult.annualFuelCost ? [{ name: "Fuel", value: euiResult.annualFuelCost, fill: CHART_COLORS.fuel }] : []),
                ];
                return costDonutData.length > 0 ? (
                  <div className="rounded-lg border border-border bg-card p-4">
                    <h3 className="text-sm font-semibold text-foreground mb-2">Annual Cost Breakdown</h3>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={costDonutData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={70}
                            paddingAngle={3}
                            label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                          >
                            {costDonutData.map((entry, i) => (
                              <Cell key={`cd-${i}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: number | undefined) => [`$${(value ?? 0).toLocaleString()}`, "Cost"]} contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ) : null;
              })()}
              {/* Savings Opportunity Bar */}
              {totalSavings > 0 && euiResult.totalUtilityCost && (() => {
                const savingsBarData = [
                  { name: "Annual Cost", current: euiResult.totalUtilityCost - totalSavings, savings: totalSavings },
                ];
                return (
                  <div className="rounded-lg border border-border bg-card p-4">
                    <h3 className="text-sm font-semibold text-foreground mb-2">Savings Opportunity</h3>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={savingsBarData} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                          <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                          <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
                          <Tooltip formatter={(value: number | undefined, name?: string) => [`$${(value ?? 0).toLocaleString()}`, name === "current" ? "Remaining Cost" : "Potential Savings"]} contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }} />
                          <Bar dataKey="current" stackId="cost" fill={CHART_COLORS.slate} name="Remaining Cost" radius={[0, 0, 0, 0]} />
                          <Bar dataKey="savings" stackId="cost" fill={CHART_COLORS.green} name="Potential Savings" radius={[0, 4, 4, 0]} />
                          <Legend />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* EUI Gauge Visualization */}
          {benchmark && euiResult.siteEUI != null && (() => {
            const bMin = benchmark.median * 0.4;
            const bMax = benchmark.median * 2;
            const siteEUI = euiResult.siteEUI;
            const pct = Math.min(100, Math.max(0, ((siteEUI - bMin) / (bMax - bMin)) * 100));
            const medianPct = ((benchmark.median - bMin) / (bMax - bMin)) * 100;
            return (
              <div className="mt-4 rounded-lg border border-border bg-card p-4">
                <h3 className="text-sm font-semibold text-foreground mb-2">EUI Benchmark Gauge</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Your {siteEUI} kBtu/sf/yr vs {benchmark.occupancyType} median {benchmark.median} kBtu/sf/yr — <strong>{rating === "good" ? "Better than average" : rating === "poor" ? "Below average — significant improvement opportunity" : "Average performance"}</strong>
                </p>
                <div className="relative h-8 rounded-full overflow-hidden" style={{ background: "linear-gradient(to right, #10b981, #f59e0b 50%, #ef4444)" }}>
                  {/* Median reference line */}
                  <div className="absolute top-0 bottom-0 w-0.5 bg-white/80 z-10" style={{ left: `${medianPct}%` }}>
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-muted-foreground font-medium">
                      Median {benchmark.median}
                    </div>
                  </div>
                  {/* Building marker */}
                  <div className="absolute top-1/2 -translate-y-1/2 z-20" style={{ left: `${pct}%` }}>
                    <div className="w-5 h-5 rounded-full bg-white border-2 border-foreground shadow -ml-2.5" />
                    <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-foreground">
                      {siteEUI}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between mt-6 text-[10px] text-muted-foreground">
                  <span>Efficient</span>
                  <span>Average</span>
                  <span>Poor</span>
                </div>
              </div>
            );
          })()}
        </SectionCard>

        {/* ─── Energy Calculations ─── */}
        <SectionCard title="Energy Use & Calculations" icon={Zap} defaultOpen={true}>
          {/* Calculation breakdown */}
          <h3 className="text-sm font-semibold text-foreground mb-2">Calculation Breakdown</h3>
          <DataTable
            headers={["Step", "Value"]}
            rows={[
              ...(euiResult.annualElectricKWh ? [["Annual Electric Usage", `${fmtN(euiResult.annualElectricKWh)} kWh`]] : []),
              ...(euiResult.annualElectricKBTU ? [["Electric → kBtu (× 3.412)", `${fmtN(euiResult.annualElectricKBTU)} kBtu`]] : []),
              ...(euiResult.annualFuelKBTU ? [[`Fuel (${cap(auditData.utilityBaseline.primaryFuelType)})`, `${fmtN(euiResult.annualFuelKBTU)} kBtu`]] : []),
              ...(euiResult.totalSiteKBTU ? [["Total Site Energy", `${fmtN(euiResult.totalSiteKBTU)} kBtu`]] : []),
              ...(sqft && euiResult.siteEUI != null ? [[`Site EUI (${fmtN(euiResult.totalSiteKBTU)} ÷ ${fmtN(sqft)} sf)`, `${euiResult.siteEUI} kBtu/sf/yr`]] : []),
              ...(euiResult.totalSourceKBTU ? [["Source Energy (with source factors)", `${fmtN(euiResult.totalSourceKBTU)} kBtu`]] : []),
              ...(sqft && euiResult.sourceEUI != null ? [["Source EUI", `${euiResult.sourceEUI} kBtu/sf/yr`]] : []),
              ...(euiResult.avgElectricCostPerKWh ? [["Avg Electric Rate", `$${euiResult.avgElectricCostPerKWh.toFixed(3)}/kWh`]] : []),
              ...(euiResult.avgFuelCostPerUnit ? [["Avg Fuel Rate", `$${euiResult.avgFuelCostPerUnit.toFixed(2)}/unit`]] : []),
              ...(euiResult.costPerSqFt ? [["Cost per Sq Ft", `$${euiResult.costPerSqFt.toFixed(2)}/sf`]] : []),
            ]}
          />

          {/* Monthly Usage Trend dual-axis line chart */}
          {elec.length > 0 && (() => {
            const MONTH_ORDER_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const trendData = MONTH_ORDER.map((month, i) => {
              const eEntry = elec.find((e) => e.month === month);
              const gEntry = gas.find((g) => g.month === month);
              return {
                month: MONTH_ORDER_SHORT[i],
                electricKwh: eEntry?.usage ?? 0,
                gasUsage: gEntry?.usage ?? 0,
              };
            }).filter((d) => d.electricKwh > 0 || d.gasUsage > 0);
            const hasGas = trendData.some((d) => d.gasUsage > 0);
            return trendData.length > 1 ? (
              <div className="mt-5">
                <h3 className="text-sm font-semibold text-foreground mb-2">Monthly Usage Trend</h3>
                <div className="rounded-lg border border-border bg-card p-4">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData} margin={{ top: 8, right: hasGas ? 60 : 16, left: 8, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                        <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                        <YAxis yAxisId="left" tick={{ fontSize: 10 }} label={{ value: "kWh", angle: -90, position: "insideLeft", style: { fontSize: 10 } }} />
                        {hasGas && <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} label={{ value: "Therms", angle: 90, position: "insideRight", style: { fontSize: 10 } }} />}
                        <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }} />
                        <Legend />
                        <Line yAxisId="left" type="monotone" dataKey="electricKwh" name="Electric (kWh)" stroke={CHART_COLORS.electric} strokeWidth={2} dot={{ r: 3 }} />
                        {hasGas && <Line yAxisId="right" type="monotone" dataKey="gasUsage" name="Gas (Therms)" stroke={CHART_COLORS.fuel} strokeWidth={2} dot={{ r: 3 }} />}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            ) : null;
          })()}

          {/* 12 month table */}
          {utilityRows.length > 1 && (
            <>
              <h3 className="text-sm font-semibold text-foreground mt-5 mb-2">12-Month Utility Data</h3>
              <DataTable
                headers={["Month", "Electric (kWh)", "Electric ($)", "Gas (Therms)", "Gas ($)"]}
                rows={utilityRows}
                highlightLast
              />
            </>
          )}

          {/* Embedded EnergyUseCharts */}
          <div className="mt-5">
            <EnergyUseCharts auditData={auditData} />
          </div>
        </SectionCard>

        {/* ─── Concerns ─── */}
        {concerns.length > 0 && (
          <SectionCard title={`Concerns (${concerns.length})`} icon={AlertTriangle} defaultOpen={true}>
            <div className="space-y-3">
              {concerns.map((c) => (
                <div key={c.id} className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 px-4 py-3">
                  <div className="font-medium text-sm text-foreground">{c.summary}</div>
                  {c.detail && <div className="text-sm text-muted-foreground mt-1">{c.detail}</div>}
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* ─── Recommendations ─── */}
        <SectionCard title="Recommendations & Measures" icon={Lightbulb} defaultOpen={true}>
          {ecms.length === 0 && customMeasures.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No recommendations generated. Complete audit input to see measures.</p>
          ) : (
            <>
              <DataTable
                headers={["Measure", "Savings/yr", "Cost", "Rebate", "Net Cost", "Payback", "Priority"]}
                rows={[
                  ...ecms.map((e) => [e.name, `${fmt$(e.annual_savings_usd)}/yr`, fmt$(e.est_cost), fmt$(e.est_rebate), fmt$(e.est_cost - e.est_rebate), e.payback_yrs >= 999 ? "—" : `${e.payback_yrs.toFixed(1)} yr`, e.priority]),
                  ...customMeasures.map((m) => [m.name || "Custom", m.estimatedSavings ? `${fmt$(m.estimatedSavings)}/yr` : "—", fmt$(m.estimatedCost), "—", fmt$(m.estimatedCost), "—", "—"]),
                  ["TOTAL", `${fmt$(totalSavings)}/yr`, fmt$(totalCost), fmt$(totalRebate), fmt$(netCost), paybackOverall > 0 ? `${paybackOverall.toFixed(1)} yr` : "—", ""],
                ]}
                highlightLast
              />

              {/* Savings by Measure + Priority Distribution charts */}
              {ecms.length > 0 && (() => {
                const savingsByMeasure = [...ecms]
                  .sort((a, b) => b.annual_savings_usd - a.annual_savings_usd)
                  .map((e) => ({
                    name: e.name.length > 25 ? e.name.slice(0, 22) + "..." : e.name,
                    savings: e.annual_savings_usd,
                    fill: PRIORITY_COLORS[e.priority] ?? CHART_COLORS.slate,
                    priority: e.priority,
                  }));
                const priorityCounts: Record<string, number> = {};
                ecms.forEach((e) => { priorityCounts[e.priority] = (priorityCounts[e.priority] ?? 0) + 1; });
                const priorityData = Object.entries(priorityCounts).map(([name, value]) => ({
                  name,
                  value,
                  fill: PRIORITY_COLORS[name] ?? CHART_COLORS.slate,
                }));
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
                    {/* Savings by Measure */}
                    <div className="rounded-lg border border-border bg-card p-4">
                      <h3 className="text-sm font-semibold text-foreground mb-2">Savings by Measure</h3>
                      <div style={{ height: Math.max(180, savingsByMeasure.length * 36) }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={savingsByMeasure} layout="vertical" margin={{ top: 4, right: 30, left: 10, bottom: 4 }}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                            <XAxis type="number" tickFormatter={(v) => `$${v.toLocaleString()}`} tick={{ fontSize: 10 }} />
                            <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 10 }} />
                            <Tooltip formatter={(value: number | undefined) => [`$${(value ?? 0).toLocaleString()}/yr`, "Savings"]} contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }} />
                            <Bar dataKey="savings" radius={[0, 4, 4, 0]} maxBarSize={24}>
                              {savingsByMeasure.map((entry, i) => (
                                <Cell key={`sbm-${i}`} fill={entry.fill} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    {/* Priority Distribution */}
                    <div className="rounded-lg border border-border bg-card p-4">
                      <h3 className="text-sm font-semibold text-foreground mb-2">Measure Priority Distribution</h3>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={priorityData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={35}
                              outerRadius={60}
                              paddingAngle={3}
                              label={({ name, value }) => `${name} (${value})`}
                            >
                              {priorityData.map((entry, i) => (
                                <Cell key={`pd-${i}`} fill={entry.fill} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Individual ECM details */}
              <div className="mt-5 space-y-3">
                {ecms.map((ecm, i) => (
                  <div key={i} className="rounded-lg border border-border bg-muted/30 p-4">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-semibold text-foreground">{ecm.name}</h4>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${ecm.priority === "High" ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300" : ecm.priority === "Medium" ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}>
                        {ecm.priority}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-muted-foreground">
                      <div>Savings: <span className="font-medium text-foreground">{fmt$(ecm.annual_savings_usd)}/yr</span></div>
                      <div>Cost: <span className="font-medium text-foreground">{fmt$(ecm.est_cost)}</span></div>
                      <div>Rebate: <span className="font-medium text-foreground">{fmt$(ecm.est_rebate)}</span></div>
                      <div>Payback: <span className="font-medium text-foreground">{ecm.payback_yrs >= 999 ? "N/A" : `${ecm.payback_yrs.toFixed(1)} yr`}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>

        {/* ─── Building Details ─── */}
        <SectionCard title="Building & Envelope" icon={Building2} defaultOpen={false}>
          <div className="space-y-4">
            {/* Property */}
            <DataTable
              headers={["Property", "Value"]}
              rows={[
                ...(meta?.propertyDetails?.buildingName ? [["Building Name", meta.propertyDetails.buildingName]] : []),
                ...(meta?.propertyDetails?.address ? [["Address", meta.propertyDetails.address]] : []),
                ...(meta?.propertyDetails?.yearBuilt ? [["Year Built", `${meta.propertyDetails.yearBuilt}`]] : []),
                ...(meta?.propertyDetails?.occupancyType ? [["Occupancy Type", cap(meta.propertyDetails.occupancyType)]] : []),
                ...(meta?.dimensions?.totalGrossSqFt ? [["Gross Floor Area", `${meta.dimensions.totalGrossSqFt.toLocaleString()} sf`]] : []),
                ...(meta?.dimensions?.numberOfFloors ? [["Floors", `${meta.dimensions.numberOfFloors}`]] : []),
                ...(meta?.occupancyPatterns?.averageHeadcount ? [["Avg Headcount", `${meta.occupancyPatterns.averageHeadcount}`]] : []),
                ...(meta?.occupancyPatterns?.weeklyOperatingHours ? [["Operating Hours", meta.occupancyPatterns.weeklyOperatingHours]] : []),
              ]}
            />
            {/* Envelope */}
            {envelope && (
              <>
                <h3 className="text-sm font-semibold text-foreground mt-2">Envelope</h3>
                <DataTable
                  headers={["Component", "Value"]}
                  rows={[
                    ...(envelope.wallsAndRoof?.wallInsulationType ? [["Wall Insulation", cap(envelope.wallsAndRoof.wallInsulationType)]] : []),
                    ...(envelope.wallsAndRoof?.wallRValue != null ? [["Wall R-Value", `R-${envelope.wallsAndRoof.wallRValue}`]] : []),
                    ...(envelope.wallsAndRoof?.exteriorWallMaterial ? [["Exterior Material", cap(envelope.wallsAndRoof.exteriorWallMaterial)]] : []),
                    ...(envelope.wallsAndRoof?.estimatedWallAreaSqFt ? [["Wall Area", `${envelope.wallsAndRoof.estimatedWallAreaSqFt.toLocaleString()} sf`]] : []),
                    ...(envelope.wallsAndRoof?.roofInsulationType ? [["Roof Insulation", cap(envelope.wallsAndRoof.roofInsulationType)]] : []),
                    ...(envelope.wallsAndRoof?.roofRValue != null ? [["Roof R-Value", `R-${envelope.wallsAndRoof.roofRValue}`]] : []),
                    ...(envelope.wallsAndRoof?.estimatedRoofAreaSqFt ? [["Roof Area", `${envelope.wallsAndRoof.estimatedRoofAreaSqFt.toLocaleString()} sf`]] : []),
                    ...(envelope.windowsAndDoors?.windowPaneType ? [["Windows", `${cap(envelope.windowsAndDoors.windowPaneType)} pane, ${cap(envelope.windowsAndDoors.frameMaterial)} frame`]] : []),
                    ...(envelope.windowsAndDoors?.approximateWindowCount ? [["Window Count", `${envelope.windowsAndDoors.approximateWindowCount}`]] : []),
                    ...(envelope.windowsAndDoors?.weatherStrippingCondition ? [["Weather Stripping", cap(envelope.windowsAndDoors.weatherStrippingCondition)]] : []),
                    ...(envelope.infiltration?.airLeakageAssessment ? [["Air Leakage", cap(envelope.infiltration.airLeakageAssessment)]] : []),
                    ...(envelope.infiltration?.visibleGapsCracks ? [["Gaps/Cracks", cap(envelope.infiltration.visibleGapsCracks)]] : []),
                    ...(envelope.infiltration?.draftyAreasNoted ? [["Drafty Areas", envelope.infiltration.draftyAreasNoted]] : []),
                  ]}
                />
              </>
            )}
          </div>
        </SectionCard>

        {/* ─── HVAC ─── */}
        <SectionCard title="HVAC Systems" icon={ThermometerSun} defaultOpen={false}>
          {(hvac?.equipmentInventory?.length ?? 0) > 0 && (
            <>
              <h3 className="text-sm font-semibold text-foreground mb-2">Equipment</h3>
              <DataTable
                headers={["Type", "Manufacturer", "Model", "Capacity", "Year"]}
                rows={hvac!.equipmentInventory.map((eq) => [
                  cap(eq.equipmentType), eq.manufacturer || "—", eq.modelNumber || "—",
                  eq.capacity != null ? `${eq.capacity} ${eq.capacityUnit ?? ""}`.trim() : "—",
                  eq.ageYearInstalled != null ? `${eq.ageYearInstalled}` : "—",
                ])}
              />
            </>
          )}
          <div className="mt-3">
            <DataTable
              headers={["Parameter", "Value"]}
              rows={[
                ...(hvac?.efficiencyRatings?.seerRating != null ? [["SEER Rating", `${hvac.efficiencyRatings.seerRating}`]] : []),
                ...(hvac?.efficiencyRatings?.afueRating != null ? [["AFUE Rating", `${hvac.efficiencyRatings.afueRating}%`]] : []),
                ...(hvac?.efficiencyRatings?.copRating != null ? [["COP Rating", `${hvac.efficiencyRatings.copRating}`]] : []),
                ...(hvac?.efficiencyRatings?.eerRating != null ? [["EER Rating", `${hvac.efficiencyRatings.eerRating}`]] : []),
                ...(hvac?.operationalSettings?.heatingSetpoint ? [["Heating Setpoint", `${hvac.operationalSettings.heatingSetpoint}°F`]] : []),
                ...(hvac?.operationalSettings?.coolingSetpoint ? [["Cooling Setpoint", `${hvac.operationalSettings.coolingSetpoint}°F`]] : []),
                ...(hvac?.operationalSettings?.fanSchedule ? [["Fan Schedule", cap(hvac.operationalSettings.fanSchedule)]] : []),
                ...(hvac?.operationalSettings?.economizerPresent != null ? [["Economizer", `${hvac.operationalSettings.economizerPresent ? "Yes" : "No"}${hvac.operationalSettings.economizerFunctional != null ? ` (functional: ${hvac.operationalSettings.economizerFunctional ? "Yes" : "No"})` : ""}`]] : []),
                ...(hvac?.maintenanceCondition?.filterCondition ? [["Filter Condition", cap(hvac.maintenanceCondition.filterCondition)]] : []),
                ...(hvac?.maintenanceCondition?.coilCondition ? [["Coil Condition", cap(hvac.maintenanceCondition.coilCondition)]] : []),
                ...(hvac?.maintenanceCondition?.ductInsulationCondition ? [["Duct Insulation", cap(hvac.maintenanceCondition.ductInsulationCondition)]] : []),
                ...(hvac?.maintenanceCondition?.generalMaintenanceNotes ? [["Notes", hvac.maintenanceCondition.generalMaintenanceNotes]] : []),
              ]}
            />
          </div>
        </SectionCard>

        {/* ─── Lighting ─── */}
        <SectionCard title="Lighting Systems" icon={Lightbulb} defaultOpen={false}>
          {(lighting?.zones?.length ?? 0) > 0 && (
            <DataTable
              headers={["Zone", "Bulb Type", "W/Fixture", "Count", "Total W"]}
              rows={lighting!.zones.map((z) => [
                z.zoneName || "—", cap(z.bulbType), z.wattagePerFixture != null ? `${z.wattagePerFixture}` : "—",
                z.fixtureCount != null ? `${z.fixtureCount}` : "—", z.totalZoneWattage != null ? `${z.totalZoneWattage}` : "—",
              ])}
            />
          )}
          {lighting?.controls?.controlTypes?.length && (
            <p className="text-sm text-muted-foreground mt-3">
              <strong>Controls:</strong> {lighting.controls.controlTypes.map(c => cap(c)).join(", ")}
              {lighting.controls.occupancySensorType && lighting.controls.occupancySensorType !== "na" ? ` | Occupancy: ${lighting.controls.occupancySensorType.toUpperCase()}` : ""}
            </p>
          )}
          {lighting?.visualAssessment?.notes && (
            <p className="text-sm text-muted-foreground mt-1"><strong>Notes:</strong> {lighting.visualAssessment.notes}</p>
          )}
        </SectionCard>

        {/* ─── DHW + Plug Loads + Controls ─── */}
        <SectionCard title="DHW, Plug Loads & Controls" icon={Settings} defaultOpen={false}>
          {/* DHW */}
          {dhw && (
            <>
              <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2"><Droplets className="h-4 w-4" /> Domestic Hot Water</h3>
              <DataTable
                headers={["Parameter", "Value"]}
                rows={[
                  ...(dhw.heaterDetails?.heaterType ? [["Heater Type", cap(dhw.heaterDetails.heaterType)]] : []),
                  ...(dhw.heaterDetails?.manufacturerModel ? [["Model", dhw.heaterDetails.manufacturerModel]] : []),
                  ...(dhw.heaterDetails?.tankCapacity ? [["Tank Capacity", `${dhw.heaterDetails.tankCapacity} gal`]] : []),
                  ...(dhw.heaterDetails?.ageYearInstalled ? [["Installed", `${dhw.heaterDetails.ageYearInstalled} (${new Date().getFullYear() - dhw.heaterDetails.ageYearInstalled} yrs old)`]] : []),
                  ...(dhw.heaterDetails?.efficiencyRating ? [["Efficiency", `${(dhw.heaterDetails.efficiencyRating * 100).toFixed(0)}% EF`]] : []),
                  ...(dhw.setpoints?.currentTemperatureSetting ? [["Temp Setting", `${dhw.setpoints.currentTemperatureSetting}°F`]] : []),
                  ...(dhw.distribution?.hotWaterPipeInsulation ? [["Pipe Insulation", cap(dhw.distribution.hotWaterPipeInsulation)]] : []),
                ]}
              />
            </>
          )}
          {/* Plug Loads */}
          {plugs && (
            <>
              <h3 className="text-sm font-semibold text-foreground mt-4 mb-2 flex items-center gap-2"><Monitor className="h-4 w-4" /> Plug & Process Loads</h3>
              <DataTable
                headers={["Equipment", "Details"]}
                rows={[
                  ...(plugs.officeEquipment?.computerCount ? [["Computers", `${plugs.officeEquipment.computerCount}`]] : []),
                  ...(plugs.officeEquipment?.monitorCount ? [["Monitors", `${plugs.officeEquipment.monitorCount}`]] : []),
                  ...(plugs.officeEquipment?.printerCopierCount ? [["Printers/Copiers", `${plugs.officeEquipment.printerCopierCount}`]] : []),
                  ...(plugs.officeEquipment?.powerManagementEnabled ? [["Power Mgmt", cap(plugs.officeEquipment.powerManagementEnabled)]] : []),
                  ...(plugs.appliances?.vendingMachineCount ? [["Vending Machines", `${plugs.appliances.vendingMachineCount}`]] : []),
                  ...(plugs.specialtyEquipment?.serverRoomPresent != null ? [["Server Room", plugs.specialtyEquipment.serverRoomPresent ? `Yes (${cap(plugs.specialtyEquipment.serverRoomCooling)})` : "No"]] : []),
                ]}
              />
            </>
          )}
          {/* Controls */}
          {controls && (
            <>
              <h3 className="text-sm font-semibold text-foreground mt-4 mb-2 flex items-center gap-2"><Wind className="h-4 w-4" /> Controls & Automation</h3>
              <DataTable
                headers={["Feature", "Status"]}
                rows={[
                  ...(controls.systemType?.controlSystem ? [["Control System", cap(controls.systemType.controlSystem)]] : []),
                  ...(controls.sequencing?.simultaneousHeatingCoolingObserved != null ? [["Simult. Heat/Cool", controls.sequencing.simultaneousHeatingCoolingObserved ? "Yes (waste)" : "No"]] : []),
                  ...(controls.sensors?.co2SensorsPresent != null ? [["CO2 Sensors", controls.sensors.co2SensorsPresent ? "Yes" : "No"]] : []),
                  ...(controls.sensors?.outsideAirTempSensorPresent != null ? [["OAT Sensor", controls.sensors.outsideAirTempSensorPresent ? `Yes (cal: ${controls.sensors.oatSensorCalibrated ?? "unknown"})` : "No"]] : []),
                ]}
              />
            </>
          )}
        </SectionCard>

        {/* ─── Financial Projection ─── */}
        {totalSavings > 0 && (
          <SectionCard title="10-Year Financial Projection" icon={TrendingDown} defaultOpen={true}>
            <DataTable
              headers={["Year", "Annual Savings", "Cumulative", "Net Benefit", "Status"]}
              rows={Array.from({ length: 10 }, (_, i) => {
                const yr = i + 1;
                const cum = totalSavings * yr;
                const net = cum - netCost;
                return [`Year ${yr}`, `${fmt$(totalSavings)}/yr`, fmt$(cum), fmt$(net), net >= 0 ? "Positive ROI" : "Payback"];
              })}
            />
            <div className="mt-4 rounded-lg bg-primary/5 border border-primary/20 px-4 py-3 text-sm text-foreground">
              <strong>Summary:</strong> Net investment of {fmt$(netCost)} pays back in <strong>{paybackOverall.toFixed(1)} years</strong>.
              10-year net benefit: <strong>{fmt$(totalSavings * 10 - netCost)}</strong> —
              ROI: <strong>{netCost > 0 ? (((totalSavings * 10 - netCost) / netCost) * 100).toFixed(0) : "∞"}%</strong>
            </div>

            {/* Cumulative Savings Area Chart */}
            {(() => {
              const projData = Array.from({ length: 10 }, (_, i) => {
                const yr = i + 1;
                const cum = totalSavings * yr;
                return { year: `Yr ${yr}`, cumulative: cum };
              });
              return (
                <div className="mt-5 rounded-lg border border-border bg-card p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-2">Cumulative Savings vs Investment</h3>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={projData} margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
                        <defs>
                          <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={CHART_COLORS.green} stopOpacity={0.4} />
                            <stop offset="100%" stopColor={CHART_COLORS.green} stopOpacity={0.05} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                        <XAxis dataKey="year" tick={{ fontSize: 10 }} />
                        <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(value: number | undefined) => [`$${(value ?? 0).toLocaleString()}`, "Cumulative Savings"]} contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }} />
                        <ReferenceLine y={netCost} stroke={CHART_COLORS.amber} strokeDasharray="6 4" strokeWidth={2} label={{ value: `Investment: ${fmt$(netCost)}`, position: "right", fill: CHART_COLORS.amber, fontSize: 10 }} />
                        <Area type="monotone" dataKey="cumulative" stroke={CHART_COLORS.green} fill="url(#savingsGradient)" strokeWidth={2} name="Cumulative Savings" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })()}
          </SectionCard>
        )}

        {/* ─── Footer ─── */}
        <div className="text-center text-xs text-muted-foreground py-6 border-t border-border">
          Report generated on {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} &mdash; Confidential
        </div>
      </div>
    </main>
  );
}
