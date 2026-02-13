"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { calculateEUI, CONVERSION_FACTORS } from "@/lib/eui-calculator";
import type { AuditData, GasUtilityEntry, PrimaryFuelType } from "@/lib/audit-types";
import { cn } from "@/lib/utils";

// CO2 emission factors (kg CO2 per unit) — US averages
const CO2_ELECTRIC_KG_PER_KWH = 0.4;
const CO2_NATURAL_GAS_KG_PER_THERM = 5.3;
const CO2_OIL_KG_PER_GAL = 10.2;
const CO2_PROPANE_KG_PER_GAL = 5.8;

function gasEntryToKBTU(entry: GasUtilityEntry, primaryFuelType: PrimaryFuelType | null): number {
  const u = entry.usage ?? 0;
  if (u <= 0) return 0;
  switch (primaryFuelType) {
    case "natural_gas":
      return entry.usageUnit === "ccf" ? u * CONVERSION_FACTORS.CCF_NATURAL_GAS_TO_KBTU : u * CONVERSION_FACTORS.THERM_TO_KBTU;
    case "oil":
      return u * CONVERSION_FACTORS.OIL_GAL_TO_KBTU;
    case "propane":
      return u * CONVERSION_FACTORS.PROPANE_GAL_TO_KBTU;
    default:
      return entry.usageUnit === "ccf" ? u * CONVERSION_FACTORS.CCF_NATURAL_GAS_TO_KBTU : u * CONVERSION_FACTORS.THERM_TO_KBTU;
  }
}

interface EnergyUseChartsProps {
  auditData: AuditData;
  className?: string;
}

/** Chart data for EUI comparison (Site, Electric, Fuel) */
function buildEuiChartData(ub: AuditData["utilityBaseline"]) {
  const items: { name: string; value: number; fill: string }[] = [];
  if (ub.calculatedEUI != null && ub.calculatedEUI > 0) {
    items.push({ name: "Site EUI", value: ub.calculatedEUI, fill: "var(--chart-1)" });
  }
  if (ub.electricEUI != null && ub.electricEUI > 0) {
    items.push({ name: "Electric EUI", value: ub.electricEUI, fill: "var(--chart-2)" });
  }
  if (ub.fuelEUI != null && ub.fuelEUI > 0) {
    items.push({ name: "Fuel EUI", value: ub.fuelEUI, fill: "var(--chart-3)" });
  }
  return items;
}

/** Chart data for annual cost breakdown */
function buildCostBreakdownData(ub: AuditData["utilityBaseline"]) {
  const items: { name: string; value: number; fill: string }[] = [];
  if (ub.annualElectricCost != null && ub.annualElectricCost > 0) {
    items.push({ name: "Electric", value: ub.annualElectricCost, fill: "var(--chart-2)" });
  }
  if (ub.annualFuelCost != null && ub.annualFuelCost > 0) {
    items.push({ name: "Fuel", value: ub.annualFuelCost, fill: "var(--chart-3)" });
  }
  return items;
}

const MONTH_ORDER = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Monthly series from electricity + gas for usage and cost */
function buildMonthlyData(ub: AuditData["utilityBaseline"]) {
  const byKey = new Map<string, { period: string; year: number; monthIndex: number; electricKwh: number; electricCost: number; gasUsage: number; gasCost: number }>();

  ub.electricity
    .filter((e) => e.usage != null || e.cost != null)
    .forEach((e) => {
      const key = `${e.year}-${e.month}`;
      const monthIndex = MONTH_ORDER.indexOf(e.month);
      const existing = byKey.get(key) ?? {
        period: `${e.month.slice(0, 3)} ${e.year}`,
        year: e.year,
        monthIndex: monthIndex >= 0 ? monthIndex : 0,
        electricKwh: 0,
        electricCost: 0,
        gasUsage: 0,
        gasCost: 0,
      };
      existing.electricKwh += e.usage ?? 0;
      existing.electricCost += e.cost ?? 0;
      byKey.set(key, existing);
    });

  ub.gas
    .filter((e) => e.usage != null || e.cost != null)
    .forEach((e) => {
      const key = `${e.year}-${e.month}`;
      const monthIndex = MONTH_ORDER.indexOf(e.month);
      const existing = byKey.get(key) ?? {
        period: `${e.month.slice(0, 3)} ${e.year}`,
        year: e.year,
        monthIndex: monthIndex >= 0 ? monthIndex : 0,
        electricKwh: 0,
        electricCost: 0,
        gasUsage: 0,
        gasCost: 0,
      };
      existing.gasUsage += e.usage ?? 0;
      existing.gasCost += e.cost ?? 0;
      byKey.set(key, existing);
    });

  const sorted = Array.from(byKey.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);
  return sorted;
}

/** Last 12 months of data for the 12-month table (or all if fewer) */
function buildTwelveMonthTableData(ub: AuditData["utilityBaseline"]) {
  const monthly = buildMonthlyData(ub);
  const last12 = monthly.slice(-12);
  const fuelUnit = ub.gas[0]?.usageUnit ?? "therms";
  return { rows: last12, fuelUnit };
}

/** Monthly energy in MMBtu for load profile (electric + fuel kBTU per month → MMBtu) */
function buildLoadProfileMMBtu(
  ub: AuditData["utilityBaseline"]
): { period: string; mmbtu: number; electricKbtu: number; fuelKbtu: number }[] {
  const byKey = new Map<string, { period: string; electricKbtu: number; fuelKbtu: number }>();

  ub.electricity.forEach((e) => {
    const key = `${e.year}-${e.month}`;
    const kbtu = (e.usage ?? 0) * CONVERSION_FACTORS.KWH_TO_KBTU;
    const existing = byKey.get(key) ?? { period: `${e.month.slice(0, 3)} ${e.year}`, electricKbtu: 0, fuelKbtu: 0 };
    existing.electricKbtu += kbtu;
    byKey.set(key, existing);
  });

  ub.gas.forEach((e) => {
    const key = `${e.year}-${e.month}`;
    const kbtu = gasEntryToKBTU(e, ub.primaryFuelType);
    const existing = byKey.get(key) ?? { period: `${e.month.slice(0, 3)} ${e.year}`, electricKbtu: 0, fuelKbtu: 0 };
    existing.fuelKbtu += kbtu;
    byKey.set(key, existing);
  });

  return Array.from(byKey.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => ({
      period: v.period,
      mmbtu: (v.electricKbtu + v.fuelKbtu) / 1000,
      electricKbtu: v.electricKbtu,
      fuelKbtu: v.fuelKbtu,
    }));
}

/** CO2 in kg from annual electric KWh and fuel kBTU */
function calcCO2Kg(
  annualElectricKWh: number | null,
  annualFuelKBTU: number | null,
  primaryFuelType: PrimaryFuelType | null
): number {
  let kg = 0;
  if (annualElectricKWh != null && annualElectricKWh > 0) {
    kg += annualElectricKWh * CO2_ELECTRIC_KG_PER_KWH;
  }
  if (annualFuelKBTU != null && annualFuelKBTU > 0 && primaryFuelType) {
    if (primaryFuelType === "natural_gas") {
      kg += (annualFuelKBTU / 100) * CO2_NATURAL_GAS_KG_PER_THERM;
    } else if (primaryFuelType === "oil") {
      kg += (annualFuelKBTU / CONVERSION_FACTORS.OIL_GAL_TO_KBTU) * CO2_OIL_KG_PER_GAL;
    } else if (primaryFuelType === "propane") {
      kg += (annualFuelKBTU / CONVERSION_FACTORS.PROPANE_GAL_TO_KBTU) * CO2_PROPANE_KG_PER_GAL;
    } else {
      kg += (annualFuelKBTU / 100) * CO2_NATURAL_GAS_KG_PER_THERM;
    }
  }
  return Math.round(kg);
}

function fuelTypeLabel(t: PrimaryFuelType | null): string {
  if (!t) return "Fuel";
  switch (t) {
    case "natural_gas": return "Natural gas";
    case "oil": return "Oil";
    case "propane": return "Propane";
    case "electric": return "Electric";
    default: return "Fuel";
  }
}

export function EnergyUseCharts({ auditData, className }: EnergyUseChartsProps) {
  const ub = auditData.utilityBaseline;
  const sqft = auditData.buildingMetadata?.dimensions?.totalGrossSqFt ?? null;

  const euiResult = useMemo(() => calculateEUI(ub, sqft), [ub, sqft]);
  const euiData = useMemo(() => buildEuiChartData(ub), [ub]);
  const costData = useMemo(() => buildCostBreakdownData(ub), [ub]);
  const monthlyData = useMemo(() => buildMonthlyData(ub), [ub]);
  const twelveMonth = useMemo(() => buildTwelveMonthTableData(ub), [ub]);
  const loadProfileData = useMemo(() => buildLoadProfileMMBtu(ub), [ub]);

  const yearlyMMBtu = (euiResult.totalSiteKBTU ?? 0) / 1000;
  const co2Kg = useMemo(
    () => calcCO2Kg(euiResult.annualElectricKWh, euiResult.annualFuelKBTU, ub.primaryFuelType),
    [euiResult.annualElectricKWh, euiResult.annualFuelKBTU, ub.primaryFuelType]
  );
  const energyMixData = useMemo(() => {
    const elec = euiResult.annualElectricKBTU ?? 0;
    const fuel = euiResult.annualFuelKBTU ?? 0;
    const items: { name: string; value: number; fill: string }[] = [];
    if (elec > 0) items.push({ name: "Electric", value: elec, fill: "var(--chart-2)" });
    if (fuel > 0) items.push({ name: fuelTypeLabel(ub.primaryFuelType), value: fuel, fill: "var(--chart-3)" });
    return items;
  }, [euiResult.annualElectricKBTU, euiResult.annualFuelKBTU, ub.primaryFuelType]);

  const hasEui = euiData.length > 0;
  const hasCost = costData.length > 0;
  const hasMonthly = monthlyData.length > 0;
  const hasTwelveMonth = twelveMonth.rows.length > 0;
  const hasYearlyOrLoad = yearlyMMBtu > 0 || loadProfileData.length > 0;
  const hasCo2 = co2Kg > 0;
  const hasMix = energyMixData.length > 0;

  if (!hasEui && !hasCost && !hasMonthly && !hasTwelveMonth && !hasYearlyOrLoad && !hasCo2 && !hasMix) {
    return (
      <div
        className={cn(
          "rounded-xl border border-border/80 bg-muted/30 p-6 text-center text-sm text-muted-foreground",
          className
        )}
      >
        Complete the Utility Bills section in the Input tab to see energy use charts here.
      </div>
    );
  }

  const fuelUnitLabel = twelveMonth.fuelUnit === "ccf" ? "CCF" : "Therms";

  return (
    <div className={cn("space-y-6", className)}>
      {/* Yearly energy consumption (MMBtu) */}
      {hasYearlyOrLoad && (
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-sm">
          <h3 className="mb-1 text-sm font-semibold text-foreground">Yearly energy consumption</h3>
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {yearlyMMBtu > 0 ? yearlyMMBtu.toFixed(2) : "—"} <span className="text-base font-normal text-muted-foreground">MMBtu</span>
          </p>
        </div>
      )}

      {/* Load profile (MMBtu) */}
      {loadProfileData.length > 0 && (
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Load profile (MMBtu)</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={loadProfileData} margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} unit=" MMBtu" />
                <Tooltip
                  formatter={(value: number | undefined) => [value != null ? value.toFixed(2) : "", "MMBtu"]}
                  contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }}
                />
                <Bar dataKey="mmbtu" name="MMBtu" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* CO2 Footprint & Energy mix side by side */}
      {(hasCo2 || hasMix) && (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {hasCo2 && (
          <div className="rounded-xl border border-border/80 bg-card p-4 shadow-sm">
            <h3 className="mb-1 text-sm font-semibold text-foreground">CO₂ footprint</h3>
            <p className="text-2xl font-semibold tabular-nums text-foreground">
              {co2Kg >= 1000 ? `${(co2Kg / 1000).toFixed(2)} t` : `${co2Kg} kg`} <span className="text-base font-normal text-muted-foreground">CO₂e/yr</span>
            </p>
          </div>
        )}
        {hasMix && (
          <div className="rounded-xl border border-border/80 bg-card p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Energy mix by fuel type</h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={energyMixData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={64}
                    paddingAngle={2}
                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  >
                    {energyMixData.map((entry, index) => (
                      <Cell key={`mix-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number | undefined) => [value != null ? (value / 1000).toFixed(2) : "", "kBTU"]}
                    contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
      )}

      {/* 12-Month Fuel Usage & Electricity Cost table */}
      {
       //</div>hasTwelveMonth && false && (
       //<div className="rounded-xl border border-border/80 bg-card overflow-hidden shadow-sm">
       //  <div className="border-b border-border/80 bg-muted/40 px-4 py-3">
       //    <h3 className="text-sm font-semibold text-foreground">
       //      12-Month Fuel Usage & Electricity Cost
       //    </h3>
       //  </div>
       //  <div className="overflow-x-auto">
       //    <table className="w-full text-sm">
       //      <thead>
       //        <tr className="border-b border-border/80 bg-muted/20">
       //          <th className="text-left font-medium text-foreground py-2.5 px-4">Month</th>
       //          <th className="text-right font-medium text-foreground py-2.5 px-4">Electricity ($)</th>
       //          <th className="text-right font-medium text-foreground py-2.5 px-4">Fuel usage ({fuelUnitLabel})</th>
       //          <th className="text-right font-medium text-foreground py-2.5 px-4">Fuel cost ($)</th>
       //        </tr>
       //      </thead>
       //      <tbody>
       //        {twelveMonth.rows.map((row, i) => (
       //          <tr key={`${row.period}-${i}`} className="border-b border-border/60 last:border-0 hover:bg-muted/20">
       //            <td className="py-2 px-4 text-foreground">{row.period}</td>
       //            <td className="py-2 px-4 text-right tabular-nums">
       //              {row.electricCost > 0 ? `$${row.electricCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
       //            </td>
       //            <td className="py-2 px-4 text-right tabular-nums">
       //              {row.gasUsage > 0 ? row.gasUsage.toLocaleString("en-US", { maximumFractionDigits: 1 }) : "—"}
       //            </td>
       //            <td className="py-2 px-4 text-right tabular-nums">
       //              {row.gasCost > 0 ? `$${row.gasCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
       //            </td>
       //          </tr>
       //        ))}
       //      </tbody>
       //    </table>
       //  </div>
       //</div>)
       }

      {/* Top row: EUI + Annual cost side by side on larger screens */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* EUI comparison */}
        {hasEui && (
          <div className="rounded-xl border border-border/80 bg-card p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Energy Use Intensity (EUI)
          </h3>
          <p className="mb-4 text-xs text-muted-foreground">
            kBtu per sq ft per year — lower is more efficient.
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={euiData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 70, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                <XAxis type="number" unit=" kBtu/sq ft/yr" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={68} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value: number | undefined) => [value != null ? value.toFixed(1) : "", "EUI"]}
                  contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={32}>
                  {euiData.map((entry, index) => (
                    <Cell key={`eui-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        )}

        {/* Annual cost breakdown */}
        {hasCost && (
          <div className="rounded-xl border border-border/80 bg-card p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-foreground">
              Annual Cost Breakdown
            </h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={costData}
                  margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    formatter={(value: number | undefined) => [value != null ? `$${value.toLocaleString()}` : "", "Cost"]}
                    contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="var(--chart-2)">
                    {costData.map((entry, index) => (
                      <Cell key={`cost-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Monthly total cost over time - full width */}
      {hasMonthly && (
        <div className="rounded-xl border border-border/80 bg-card p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Monthly Cost (Electric + Fuel)
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData.map((d) => ({
                  period: d.period,
                  totalCost: d.electricCost + d.gasCost,
                  electricCost: d.electricCost,
                  gasCost: d.gasCost,
                }))}
                margin={{ top: 8, right: 16, left: 8, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)" }}
                  formatter={(value: number | undefined, name?: string) => {
                    const label = name === "totalCost" ? "Total" : name === "electricCost" ? "Electric" : "Fuel";
                    return [value != null ? `$${Number(value).toFixed(2)}` : "", label];
                  }}
                />
                <Bar dataKey="totalCost" name="Total cost" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
