/**
 * Final Report PDF Generator
 * Produces a clean, comprehensive PDF that mirrors the Report tab view.
 * Single scrollable report: Preliminary Report, Metrics, Calculations,
 * Concerns, Recommendations, Building Details, HVAC, Lighting, DHW,
 * Plug Loads, Controls, Financial Projection.
 */

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { AuditData, ECM, Measure } from "./audit-types";
import { calculateEUI, getBenchmark, getEUIPerformanceRating } from "./eui-calculator";

// ── Colors ──
const C = {
  primary: [16, 185, 129] as [number, number, number],
  primaryDk: [5, 150, 105] as [number, number, number],
  primaryLt: [209, 250, 229] as [number, number, number],
  dark: [15, 23, 42] as [number, number, number],
  text: [51, 65, 85] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  line: [203, 213, 225] as [number, number, number],
  bg: [241, 245, 249] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  amber: [217, 119, 6] as [number, number, number],
  red: [220, 38, 38] as [number, number, number],
};

const M = 22; // margin
const PW = 210;
const PH = 297;
const CW = PW - 2 * M;

// ── Helpers ──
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

function overflow(doc: jsPDF, y: number, need: number): number {
  if (y + need > PH - 18) { doc.addPage(); return 28; }
  return y;
}

function heading(doc: jsPDF, title: string, y: number): number {
  y = overflow(doc, y, 16);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.dark);
  doc.text(title, M, y);
  y += 2;
  doc.setDrawColor(...C.primary);
  doc.setLineWidth(0.7);
  doc.line(M, y, M + CW, y);
  return y + 7;
}

function subheading(doc: jsPDF, title: string, y: number): number {
  y = overflow(doc, y, 12);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.dark);
  doc.text(title, M, y);
  return y + 6;
}

function body(doc: jsPDF, text: string, y: number): number {
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...C.text);
  const lines = doc.splitTextToSize(text, CW);
  for (const line of lines) {
    y = overflow(doc, y, 5);
    doc.text(line, M, y);
    y += 4.5;
  }
  return y + 3;
}

function table(doc: jsPDF, y: number, headers: string[], rows: string[][], opts?: { highlightLast?: boolean; colWidths?: Record<number, number> }): number {
  autoTable(doc, {
    startY: y,
    head: [headers],
    body: rows,
    margin: { left: M, right: M },
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: C.text, overflow: "linebreak" },
    headStyles: { fillColor: C.primary, textColor: C.white, fontStyle: "bold", fontSize: 8.5 },
    alternateRowStyles: { fillColor: C.bg },
    columnStyles: opts?.colWidths ? Object.fromEntries(Object.entries(opts.colWidths).map(([k, v]) => [k, { cellWidth: v }])) : {},
    didParseCell: (hookData) => {
      if (opts?.highlightLast && hookData.section === "body" && hookData.row.index === rows.length - 1) {
        hookData.cell.styles.fontStyle = "bold";
        hookData.cell.styles.fillColor = C.primaryLt;
        hookData.cell.styles.textColor = C.dark;
      }
    },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (doc as any).lastAutoTable.finalY + 6;
}

function metricBoxes(doc: jsPDF, y: number, items: { label: string; value: string; sub?: string }[]): number {
  y = overflow(doc, y, 28);
  const boxW = (CW - (items.length - 1) * 3) / items.length;
  items.forEach((item, i) => {
    const x = M + i * (boxW + 3);
    doc.setFillColor(...C.primaryLt);
    doc.roundedRect(x, y, boxW, 22, 2, 2, "F");
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C.muted);
    doc.text(item.label, x + 3, y + 7);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...C.primaryDk);
    doc.text(item.value, x + 3, y + 15);
    if (item.sub) {
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...C.muted);
      doc.text(item.sub, x + 3, y + 20);
    }
  });
  return y + 28;
}

// ── Exports ──

interface FinalPdfData {
  auditData: AuditData;
  ecms: ECM[];
  customMeasures: Measure[];
  buildingName: string;
  jobAddress: string;
  aiSummary: string | null;
}

export function generateFinalPdf(data: FinalPdfData): void {
  const { auditData, ecms, customMeasures, buildingName, jobAddress, aiSummary } = data;
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const sqft = auditData.buildingMetadata?.dimensions?.totalGrossSqFt ?? null;
  const euiResult = calculateEUI(auditData.utilityBaseline, sqft);
  const totalSavings = ecms.reduce((s, e) => s + e.annual_savings_usd, 0) + customMeasures.reduce((s, m) => s + (m.estimatedSavings ?? 0), 0);
  const totalCost = ecms.reduce((s, e) => s + e.est_cost, 0) + customMeasures.reduce((s, m) => s + (m.estimatedCost ?? 0), 0);
  const totalRebate = ecms.reduce((s, e) => s + e.est_rebate, 0);
  const netCost = totalCost - totalRebate;
  const payback = totalSavings > 0 ? netCost / totalSavings : 0;
  const meta = auditData.buildingMetadata;

  // ════════════════════════════════════════
  // COVER
  // ════════════════════════════════════════
  doc.setFillColor(...C.primary);
  doc.rect(0, 0, PW, 65, "F");
  doc.setFontSize(26);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.white);
  doc.text("Energy Audit Report", M, 30);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(buildingName, M, 42);
  doc.setFontSize(9);
  doc.text(jobAddress, M, 50);
  doc.text(new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), M, 58);

  let y = 78;

  // Quick stats
  y = metricBoxes(doc, y, [
    { label: "Site EUI", value: euiResult.siteEUI != null ? `${euiResult.siteEUI}` : "—", sub: "kBtu/sf/yr" },
    { label: "Annual Cost", value: fmt$(euiResult.totalUtilityCost), sub: "per year" },
    { label: "Potential Savings", value: fmt$(totalSavings), sub: "per year" },
    { label: "Measures", value: `${ecms.length + customMeasures.length}`, sub: "recommendations" },
  ]);

  // Building quick info
  y += 2;
  const infoRows: string[][] = [];
  if (meta?.propertyDetails?.yearBuilt) infoRows.push(["Year Built", `${meta.propertyDetails.yearBuilt}`]);
  if (sqft) infoRows.push(["Floor Area", `${sqft.toLocaleString()} sf`]);
  if (meta?.dimensions?.numberOfFloors) infoRows.push(["Floors", `${meta.dimensions.numberOfFloors}`]);
  if (meta?.propertyDetails?.occupancyType) infoRows.push(["Type", cap(meta.propertyDetails.occupancyType)]);
  if (meta?.occupancyPatterns?.averageHeadcount) infoRows.push(["Avg Occupants", `${meta.occupancyPatterns.averageHeadcount}`]);
  if (meta?.occupancyPatterns?.weeklyOperatingHours) infoRows.push(["Hours", meta.occupancyPatterns.weeklyOperatingHours]);
  if (infoRows.length > 0) {
    y = table(doc, y, ["Property", "Value"], infoRows, { colWidths: { 0: 40 } });
  }

  // ════════════════════════════════════════
  // PRELIMINARY REPORT
  // ════════════════════════════════════════
  doc.addPage();
  y = 28;
  y = heading(doc, "Preliminary Report", y);
  if (aiSummary) {
    y = body(doc, aiSummary, y);
  } else {
    // Auto-generated summary
    const parts: string[] = [];
    parts.push(`A comprehensive energy audit was conducted for ${buildingName}${jobAddress ? ` at ${jobAddress}` : ""}.`);
    if (sqft) parts.push(`The ${sqft.toLocaleString()} sq ft ${cap(meta?.propertyDetails?.occupancyType)} building was assessed for energy performance and improvement opportunities.`);
    if (euiResult.siteEUI != null) parts.push(`The building's Site EUI of ${euiResult.siteEUI} kBtu/sf/yr indicates ${getEUIPerformanceRating(euiResult.siteEUI, meta?.propertyDetails?.occupancyType ?? null) === "good" ? "better-than-average" : "typical"} energy performance for its type.`);
    if (euiResult.totalUtilityCost) parts.push(`Annual utility costs total ${fmt$(euiResult.totalUtilityCost)}.`);
    if (ecms.length > 0) parts.push(`${ecms.length + customMeasures.length} energy conservation measures were identified with potential savings of ${fmt$(totalSavings)}/yr and a simple payback of ${payback.toFixed(1)} years after ${fmt$(totalRebate)} in CT Energize rebates.`);
    const concerns = auditData.concerns?.entries ?? [];
    if (concerns.length > 0) parts.push(`Key concerns: ${concerns.map(c => c.summary).filter(Boolean).join("; ")}.`);
    y = body(doc, parts.join(" "), y);
  }

  // Disclaimer
  y = overflow(doc, y, 16);
  doc.setFillColor(...([254, 243, 199] as [number, number, number]));
  doc.roundedRect(M, y, CW, 14, 2, 2, "F");
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.amber);
  doc.text("Disclaimer:", M + 4, y + 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...C.text);
  const disclaimerLines = doc.splitTextToSize(
    "This is a preliminary report. All values, findings, and recommendations presented are subject to change and are not indicative of the final audit report.",
    CW - 8
  );
  let dy = y + 5;
  for (const line of disclaimerLines) {
    dy += 3.5;
    doc.text(line, M + 4, dy);
  }
  y += 18;

  // ════════════════════════════════════════
  // ENERGY CALCULATIONS
  // ════════════════════════════════════════
  y = heading(doc, "Energy Use & Calculations", y);

  // Calculation breakdown
  y = subheading(doc, "Calculation Breakdown", y);
  const calcRows: string[][] = [];
  if (euiResult.annualElectricKWh) calcRows.push(["Annual Electric Usage", `${fmtN(euiResult.annualElectricKWh)} kWh`]);
  if (euiResult.annualElectricKBTU) calcRows.push(["Electric → kBtu (× 3.412)", `${fmtN(euiResult.annualElectricKBTU)} kBtu`]);
  if (euiResult.annualFuelKBTU) calcRows.push([`Fuel (${cap(auditData.utilityBaseline.primaryFuelType)})`, `${fmtN(euiResult.annualFuelKBTU)} kBtu`]);
  if (euiResult.totalSiteKBTU) calcRows.push(["Total Site Energy", `${fmtN(euiResult.totalSiteKBTU)} kBtu`]);
  if (sqft && euiResult.siteEUI != null) calcRows.push([`Site EUI (${fmtN(euiResult.totalSiteKBTU)} ÷ ${fmtN(sqft)} sf)`, `${euiResult.siteEUI} kBtu/sf/yr`]);
  if (euiResult.totalSourceKBTU) calcRows.push(["Source Energy (× source factors)", `${fmtN(euiResult.totalSourceKBTU)} kBtu`]);
  if (sqft && euiResult.sourceEUI != null) calcRows.push(["Source EUI", `${euiResult.sourceEUI} kBtu/sf/yr`]);
  if (euiResult.avgElectricCostPerKWh) calcRows.push(["Avg Electric Rate", `$${euiResult.avgElectricCostPerKWh.toFixed(3)}/kWh`]);
  if (euiResult.avgFuelCostPerUnit) calcRows.push(["Avg Fuel Rate", `$${euiResult.avgFuelCostPerUnit.toFixed(2)}/unit`]);
  if (euiResult.costPerSqFt) calcRows.push(["Cost per Sq Ft", `$${euiResult.costPerSqFt.toFixed(2)}/sf`]);
  if (calcRows.length > 0) {
    y = table(doc, y, ["Calculation Step", "Value"], calcRows, { colWidths: { 0: 70 } });
  }

  // Benchmark
  const benchmark = getBenchmark(meta?.propertyDetails?.occupancyType ?? null);
  if (benchmark && euiResult.siteEUI != null) {
    const rating = getEUIPerformanceRating(euiResult.siteEUI, meta?.propertyDetails?.occupancyType ?? null);
    y = overflow(doc, y, 14);
    doc.setFillColor(...(rating === "good" ? C.primaryLt : rating === "poor" ? [254, 226, 226] as [number, number, number] : [254, 243, 199] as [number, number, number]));
    doc.roundedRect(M, y, CW, 11, 2, 2, "F");
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C.text);
    doc.text(`EUI Benchmark: ${euiResult.siteEUI} vs ${benchmark.occupancyType} median ${benchmark.median} kBtu/sf/yr — ${rating === "good" ? "Better than average" : rating === "poor" ? "Below average" : "Average"}`, M + 4, y + 7);
    y += 16;
  }

  // 12-month utility
  const elec = auditData.utilityBaseline.electricity ?? [];
  const gas = auditData.utilityBaseline.gas ?? [];
  if (elec.length > 0 || gas.length > 0) {
    y = subheading(doc, "12-Month Utility Data", y);
    const MONTH_ORDER = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const months = new Set<string>();
    elec.forEach((e) => { if (e.month) months.add(e.month); });
    gas.forEach((g) => { if (g.month) months.add(g.month); });
    const sorted = [...months].sort((a, b) => MONTH_ORDER.indexOf(a) - MONTH_ORDER.indexOf(b));
    let tE = 0, tEC = 0, tG = 0, tGC = 0;
    const uRows = sorted.map((month) => {
      const eE = elec.find((e) => e.month === month);
      const gE = gas.find((g) => g.month === month);
      const ek = eE?.usage ?? 0, ec = eE?.cost ?? 0, gu = gE?.usage ?? 0, gc = gE?.cost ?? 0;
      tE += ek; tEC += ec; tG += gu; tGC += gc;
      return [month.slice(0, 3), ek ? fmtN(ek) : "—", ec ? fmt$(ec) : "—", gu ? fmtN(gu) : "—", gc ? fmt$(gc) : "—"];
    });
    uRows.push(["TOTAL", fmtN(tE), fmt$(tEC), fmtN(tG), fmt$(tGC)]);
    y = table(doc, y, ["Month", "Electric (kWh)", "Electric ($)", "Gas (Therms)", "Gas ($)"], uRows, { highlightLast: true });
  }

  // ════════════════════════════════════════
  // CONCERNS
  // ════════════════════════════════════════
  const concerns = auditData.concerns?.entries ?? [];
  if (concerns.length > 0) {
    y = heading(doc, `Concerns (${concerns.length})`, y);
    for (const c of concerns) {
      y = overflow(doc, y, 14);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...C.dark);
      doc.text(`• ${c.summary || ""}`, M + 2, y);
      y += 5;
      if (c.detail?.trim()) {
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...C.muted);
        const dLines = doc.splitTextToSize(c.detail, CW - 8);
        for (const line of dLines) {
          y = overflow(doc, y, 5);
          doc.text(line, M + 6, y);
          y += 4.5;
        }
      }
      y += 3;
    }
  }

  // ════════════════════════════════════════
  // RECOMMENDATIONS
  // ════════════════════════════════════════
  doc.addPage();
  y = 28;
  y = heading(doc, "Recommendations & Measures", y);

  if (ecms.length > 0 || customMeasures.length > 0) {
    const recRows: string[][] = [
      ...ecms.map((e) => [e.name, `${fmt$(e.annual_savings_usd)}/yr`, fmt$(e.est_cost), fmt$(e.est_rebate), fmt$(e.est_cost - e.est_rebate), e.payback_yrs >= 999 ? "—" : `${e.payback_yrs.toFixed(1)} yr`, e.priority]),
      ...customMeasures.map((m) => [m.name || "Custom", m.estimatedSavings ? `${fmt$(m.estimatedSavings)}/yr` : "—", fmt$(m.estimatedCost), "—", fmt$(m.estimatedCost), "—", "—"]),
      ["TOTAL", `${fmt$(totalSavings)}/yr`, fmt$(totalCost), fmt$(totalRebate), fmt$(netCost), payback > 0 ? `${payback.toFixed(1)} yr` : "—", ""],
    ];
    y = table(doc, y, ["Measure", "Savings/yr", "Cost", "Rebate", "Net Cost", "Payback", "Priority"], recRows, { highlightLast: true, colWidths: { 0: 48 } });

    // Summary box
    y = overflow(doc, y, 20);
    doc.setFillColor(...C.primaryLt);
    doc.roundedRect(M, y, CW, 20, 2, 2, "F");
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...C.primaryDk);
    doc.text(`Total Savings: ${fmt$(totalSavings)}/yr  |  Total Cost: ${fmt$(totalCost)}  |  Rebates: ${fmt$(totalRebate)}  |  Net: ${fmt$(netCost)}  |  Payback: ${payback.toFixed(1)} yr`, M + 5, y + 12);
    y += 28;

    // ECM details
    y = subheading(doc, "Measure Details", y);
    ecms.forEach((ecm, i) => {
      y = overflow(doc, y, 22);
      doc.setFillColor(...C.bg);
      doc.roundedRect(M, y, CW, 16, 2, 2, "F");
      doc.setFontSize(9.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...C.dark);
      doc.text(`${i + 1}. ${ecm.name}`, M + 4, y + 6);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...C.muted);
      doc.text(`Savings: ${fmt$(ecm.annual_savings_usd)}/yr  |  Cost: ${fmt$(ecm.est_cost)}  |  Rebate: ${fmt$(ecm.est_rebate)}  |  Payback: ${ecm.payback_yrs >= 999 ? "N/A" : ecm.payback_yrs.toFixed(1) + " yr"}  |  Priority: ${ecm.priority}`, M + 4, y + 12);
      y += 20;
    });
  } else {
    y = body(doc, "No recommendations generated. Complete audit input to see measures.", y);
  }

  // ════════════════════════════════════════
  // BUILDING DETAILS
  // ════════════════════════════════════════
  y = heading(doc, "Building & Envelope Details", y);
  const envelope = auditData.buildingEnvelope;
  if (envelope) {
    const envRows: string[][] = [];
    const w = envelope.wallsAndRoof;
    if (w?.wallInsulationType) envRows.push(["Wall Insulation", cap(w.wallInsulationType)]);
    if (w?.wallRValue != null) envRows.push(["Wall R-Value", `R-${w.wallRValue}`]);
    if (w?.exteriorWallMaterial) envRows.push(["Exterior Material", cap(w.exteriorWallMaterial)]);
    if (w?.estimatedWallAreaSqFt) envRows.push(["Wall Area", `${w.estimatedWallAreaSqFt.toLocaleString()} sf`]);
    if (w?.roofInsulationType) envRows.push(["Roof Insulation", cap(w.roofInsulationType)]);
    if (w?.roofRValue != null) envRows.push(["Roof R-Value", `R-${w.roofRValue}`]);
    if (w?.estimatedRoofAreaSqFt) envRows.push(["Roof Area", `${w.estimatedRoofAreaSqFt.toLocaleString()} sf`]);
    const win = envelope.windowsAndDoors;
    if (win?.windowPaneType) envRows.push(["Windows", `${cap(win.windowPaneType)} pane, ${cap(win.frameMaterial)} frame`]);
    if (win?.approximateWindowCount) envRows.push(["Window Count", `${win.approximateWindowCount}`]);
    if (win?.weatherStrippingCondition) envRows.push(["Weather Stripping", cap(win.weatherStrippingCondition)]);
    const inf = envelope.infiltration;
    if (inf?.airLeakageAssessment) envRows.push(["Air Leakage", cap(inf.airLeakageAssessment)]);
    if (inf?.visibleGapsCracks) envRows.push(["Gaps/Cracks", cap(inf.visibleGapsCracks)]);
    if (inf?.draftyAreasNoted) envRows.push(["Drafty Areas", inf.draftyAreasNoted]);
    if (envRows.length > 0) y = table(doc, y, ["Component", "Value"], envRows, { colWidths: { 0: 45 } });
  }

  // ════════════════════════════════════════
  // HVAC
  // ════════════════════════════════════════
  const hvac = auditData.hvacSystems;
  y = heading(doc, "HVAC Systems", y);
  if (hvac?.equipmentInventory?.length) {
    y = table(doc, y, ["Type", "Manufacturer", "Model", "Capacity", "Year"],
      hvac.equipmentInventory.map((eq) => [
        cap(eq.equipmentType), eq.manufacturer || "—", eq.modelNumber || "—",
        eq.capacity != null ? `${eq.capacity} ${eq.capacityUnit ?? ""}`.trim() : "—",
        eq.ageYearInstalled != null ? `${eq.ageYearInstalled}` : "—",
      ])
    );
  }
  const hvacDetail: string[][] = [];
  if (hvac?.efficiencyRatings?.seerRating != null) hvacDetail.push(["SEER", `${hvac.efficiencyRatings.seerRating}`]);
  if (hvac?.efficiencyRatings?.afueRating != null) hvacDetail.push(["AFUE", `${hvac.efficiencyRatings.afueRating}%`]);
  if (hvac?.efficiencyRatings?.copRating != null) hvacDetail.push(["COP", `${hvac.efficiencyRatings.copRating}`]);
  if (hvac?.efficiencyRatings?.eerRating != null) hvacDetail.push(["EER", `${hvac.efficiencyRatings.eerRating}`]);
  if (hvac?.operationalSettings?.heatingSetpoint) hvacDetail.push(["Heating Setpoint", `${hvac.operationalSettings.heatingSetpoint}°F`]);
  if (hvac?.operationalSettings?.coolingSetpoint) hvacDetail.push(["Cooling Setpoint", `${hvac.operationalSettings.coolingSetpoint}°F`]);
  if (hvac?.operationalSettings?.fanSchedule) hvacDetail.push(["Fan Schedule", cap(hvac.operationalSettings.fanSchedule)]);
  if (hvac?.operationalSettings?.economizerPresent != null) hvacDetail.push(["Economizer", hvac.operationalSettings.economizerPresent ? "Yes" : "No"]);
  if (hvac?.maintenanceCondition?.filterCondition) hvacDetail.push(["Filter Condition", cap(hvac.maintenanceCondition.filterCondition)]);
  if (hvac?.maintenanceCondition?.coilCondition) hvacDetail.push(["Coil Condition", cap(hvac.maintenanceCondition.coilCondition)]);
  if (hvac?.maintenanceCondition?.ductInsulationCondition) hvacDetail.push(["Duct Insulation", cap(hvac.maintenanceCondition.ductInsulationCondition)]);
  if (hvac?.maintenanceCondition?.generalMaintenanceNotes) hvacDetail.push(["Notes", hvac.maintenanceCondition.generalMaintenanceNotes]);
  if (hvacDetail.length > 0) y = table(doc, y, ["Parameter", "Value"], hvacDetail, { colWidths: { 0: 45 } });

  // ════════════════════════════════════════
  // LIGHTING
  // ════════════════════════════════════════
  const lighting = auditData.lightingSystems;
  if (lighting?.zones?.length) {
    y = heading(doc, "Lighting Systems", y);
    y = table(doc, y, ["Zone", "Bulb Type", "W/Fixture", "Count", "Total W"],
      lighting.zones.map((z) => [
        z.zoneName || "—", cap(z.bulbType), z.wattagePerFixture != null ? `${z.wattagePerFixture}` : "—",
        z.fixtureCount != null ? `${z.fixtureCount}` : "—", z.totalZoneWattage != null ? `${z.totalZoneWattage}` : "—",
      ])
    );
    if (lighting.controls?.controlTypes?.length) {
      y = overflow(doc, y, 8);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...C.text);
      doc.text(`Controls: ${lighting.controls.controlTypes.map(c => cap(c)).join(", ")}`, M, y);
      y += 6;
    }
    if (lighting.visualAssessment?.notes) {
      y = body(doc, `Notes: ${lighting.visualAssessment.notes}`, y);
    }
  }

  // ════════════════════════════════════════
  // DHW / PLUG LOADS / CONTROLS
  // ════════════════════════════════════════
  const dhw = auditData.domesticHotWater;
  const plugs = auditData.plugLoads;
  const ctrls = auditData.controlsAutomation;

  if (dhw || plugs || ctrls) {
    y = heading(doc, "DHW, Plug Loads & Controls", y);

    if (dhw) {
      y = subheading(doc, "Domestic Hot Water", y);
      const dhwRows: string[][] = [];
      if (dhw.heaterDetails?.heaterType) dhwRows.push(["Type", cap(dhw.heaterDetails.heaterType)]);
      if (dhw.heaterDetails?.manufacturerModel) dhwRows.push(["Model", dhw.heaterDetails.manufacturerModel]);
      if (dhw.heaterDetails?.tankCapacity) dhwRows.push(["Capacity", `${dhw.heaterDetails.tankCapacity} gal`]);
      if (dhw.heaterDetails?.ageYearInstalled) dhwRows.push(["Installed", `${dhw.heaterDetails.ageYearInstalled} (${new Date().getFullYear() - dhw.heaterDetails.ageYearInstalled} yrs)`]);
      if (dhw.heaterDetails?.efficiencyRating) dhwRows.push(["Efficiency", `${(dhw.heaterDetails.efficiencyRating * 100).toFixed(0)}% EF`]);
      if (dhw.setpoints?.currentTemperatureSetting) dhwRows.push(["Temp Setting", `${dhw.setpoints.currentTemperatureSetting}°F`]);
      if (dhw.distribution?.hotWaterPipeInsulation) dhwRows.push(["Pipe Insulation", cap(dhw.distribution.hotWaterPipeInsulation)]);
      if (dhwRows.length > 0) y = table(doc, y, ["Parameter", "Value"], dhwRows, { colWidths: { 0: 40 } });
    }

    if (plugs) {
      y = subheading(doc, "Plug & Process Loads", y);
      const pRows: string[][] = [];
      if (plugs.officeEquipment?.computerCount) pRows.push(["Computers", `${plugs.officeEquipment.computerCount}`]);
      if (plugs.officeEquipment?.monitorCount) pRows.push(["Monitors", `${plugs.officeEquipment.monitorCount}`]);
      if (plugs.officeEquipment?.printerCopierCount) pRows.push(["Printers/Copiers", `${plugs.officeEquipment.printerCopierCount}`]);
      if (plugs.officeEquipment?.powerManagementEnabled) pRows.push(["Power Mgmt", cap(plugs.officeEquipment.powerManagementEnabled)]);
      if (plugs.appliances?.vendingMachineCount) pRows.push(["Vending Machines", `${plugs.appliances.vendingMachineCount}`]);
      if (plugs.specialtyEquipment?.serverRoomPresent != null) pRows.push(["Server Room", plugs.specialtyEquipment.serverRoomPresent ? `Yes (${cap(plugs.specialtyEquipment.serverRoomCooling)})` : "No"]);
      if (pRows.length > 0) y = table(doc, y, ["Equipment", "Details"], pRows, { colWidths: { 0: 40 } });
    }

    if (ctrls) {
      y = subheading(doc, "Controls & Automation", y);
      const cRows: string[][] = [];
      if (ctrls.systemType?.controlSystem) cRows.push(["System", cap(ctrls.systemType.controlSystem)]);
      if (ctrls.sequencing?.simultaneousHeatingCoolingObserved != null) cRows.push(["Simult. Heat/Cool", ctrls.sequencing.simultaneousHeatingCoolingObserved ? "Yes (waste)" : "No"]);
      if (ctrls.sensors?.co2SensorsPresent != null) cRows.push(["CO2 Sensors", ctrls.sensors.co2SensorsPresent ? "Yes" : "No"]);
      if (ctrls.sensors?.outsideAirTempSensorPresent != null) cRows.push(["OAT Sensor", ctrls.sensors.outsideAirTempSensorPresent ? "Yes" : "No"]);
      if (cRows.length > 0) y = table(doc, y, ["Feature", "Status"], cRows, { colWidths: { 0: 40 } });
    }
  }

  // ════════════════════════════════════════
  // FINANCIAL PROJECTION
  // ════════════════════════════════════════
  if (totalSavings > 0) {
    doc.addPage();
    y = 28;
    y = heading(doc, "10-Year Financial Projection", y);
    const projRows = Array.from({ length: 10 }, (_, i) => {
      const yr = i + 1;
      const cum = totalSavings * yr;
      const net = cum - netCost;
      return [`Year ${yr}`, `${fmt$(totalSavings)}`, fmt$(cum), fmt$(net), net >= 0 ? "✓ ROI" : "Payback"];
    });
    y = table(doc, y, ["Year", "Annual Savings", "Cumulative", "Net Benefit", "Status"], projRows);

    // Summary
    y = overflow(doc, y, 18);
    doc.setFillColor(...C.primaryLt);
    doc.roundedRect(M, y, CW, 16, 2, 2, "F");
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...C.primaryDk);
    const roi = netCost > 0 ? (((totalSavings * 10 - netCost) / netCost) * 100).toFixed(0) : "∞";
    doc.text(`Net Investment: ${fmt$(netCost)}  |  Payback: ${payback.toFixed(1)} yr  |  10-Year Net: ${fmt$(totalSavings * 10 - netCost)}  |  ROI: ${roi}%`, M + 4, y + 10);
    y += 24;
  }

  // ════════════════════════════════════════
  // HEADERS / FOOTERS
  // ════════════════════════════════════════
  const total = doc.getNumberOfPages();
  for (let i = 2; i <= total; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C.muted);
    doc.text(buildingName, M, 10);
    doc.text("Energy Audit Report", PW - M, 10, { align: "right" });
    doc.setDrawColor(...C.line);
    doc.setLineWidth(0.2);
    doc.line(M, 12, PW - M, 12);
    doc.text(`Page ${i} of ${total}`, PW / 2, PH - 8, { align: "center" });
  }

  // ── Save ──
  const fname = `final-report-${buildingName.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 30)}.pdf`;
  doc.save(fname);
}

// Keep old export name for backward compat (unused now but safe)
export const generatePdfReport = generateFinalPdf;
