/**
 * Derive report section content from audit input data.
 * Used when reportSectionContent[sectionId] is empty so the report is pre-populated.
 */

import type { AuditData, ECM, Measure } from "./audit-types";
import { runRecommendationEngine } from "./recommendation-engine";
import type { ReportSectionId } from "./report-sections";
import { REPORT_SECTIONS } from "./report-sections";

export interface ReportSectionContent {
  title: string;
  body: string;
}

function getDefaultTitle(sectionId: ReportSectionId): string {
  const config = REPORT_SECTIONS.find((s) => s.id === sectionId);
  return config?.label ?? sectionId;
}

/** Build Concerns section from auditData.concerns */
function deriveConcerns(auditData: AuditData): ReportSectionContent {
  const entries = auditData.concerns?.entries ?? [];
  const title = getDefaultTitle("concerns");
  if (entries.length === 0) {
    return { title, body: "No concerns recorded in the audit." };
  }
  const lines = entries
    .filter((e) => e.summary?.trim() || e.detail?.trim())
    .map((e) => {
      const sum = e.summary?.trim() ?? "";
      const det = e.detail?.trim() ?? "";
      return sum ? (det ? `${sum}\n${det}` : sum) : det;
    });
  return { title, body: lines.join("\n\n") };
}

/** Build Energy Use section from utility baseline and EUI */
function deriveEnergyUse(auditData: AuditData): ReportSectionContent {
  const ub = auditData.utilityBaseline;
  const dims = auditData.buildingMetadata?.dimensions;
  const sqft = dims?.totalGrossSqFt;
  const title = getDefaultTitle("energyUse");
  const parts: string[] = [];

  if (ub.primaryFuelType) {
    parts.push(`Primary fuel: ${ub.primaryFuelType.replace("_", " ")}`);
  }
  if (ub.calculatedEUI != null && ub.calculatedEUI > 0) {
    parts.push(`Site EUI: ${ub.calculatedEUI.toFixed(1)} kBtu/sq ft/yr`);
  }
  if (ub.electricEUI != null && ub.electricEUI > 0) {
    parts.push(`Electric EUI: ${ub.electricEUI.toFixed(1)} kBtu/sq ft/yr`);
  }
  if (ub.sourceEUI != null && ub.sourceEUI > 0) {
    parts.push(`Source EUI: ${ub.sourceEUI.toFixed(1)} kBtu/sq ft/yr`);
  }
  if (ub.annualElectricCost != null && ub.annualElectricCost > 0) {
    parts.push(`Annual electric cost: $${ub.annualElectricCost.toLocaleString()}`);
  }
  if (ub.annualFuelCost != null && ub.annualFuelCost > 0) {
    parts.push(`Annual fuel cost: $${ub.annualFuelCost.toLocaleString()}`);
  }
  if (sqft != null && sqft > 0) {
    parts.push(`Gross floor area: ${sqft.toLocaleString()} sq ft`);
  }
  if (parts.length === 0) {
    return { title, body: "Utility and EUI data not yet entered. Complete the Utility Bills section in the Input tab." };
  }
  return { title, body: parts.join("\n") };
}

/** Build Solutions section from recommendation engine + refine custom measures */
function deriveSolutions(
  auditData: AuditData,
  ecms: ECM[],
  customMeasures: Measure[]
): ReportSectionContent {
  const title = getDefaultTitle("solutions");
  const lines: string[] = [];
  ecms.forEach((e) => {
    const payback = e.payback_yrs >= 999 ? "—" : `${e.payback_yrs} yr`;
    lines.push(
      `• ${e.name}: $${e.annual_savings_usd.toFixed(0)}/yr savings, $${e.est_cost.toLocaleString()} est. cost, $${e.est_rebate} rebate, ${payback} payback (${e.priority})`
    );
  });
  customMeasures.forEach((m) => {
    const name = m.name?.trim() || "Custom measure";
    const sav = m.estimatedSavings != null ? `$${m.estimatedSavings}/yr` : "—";
    const cost = m.estimatedCost != null ? `$${m.estimatedCost}` : "—";
    lines.push(`• ${name}: ${sav} savings, ${cost} est. cost`);
  });
  if (lines.length === 0) {
    return {
      title,
      body: "No recommended measures yet. Complete audit input and run the Refine tab to generate solutions.",
    };
  }
  return { title, body: lines.join("\n") };
}

/** Build Upgrade Details from envelope + HVAC + lighting highlights */
function deriveUpgradeDetails(auditData: AuditData): ReportSectionContent {
  const title = getDefaultTitle("upgradeDetails");
  const parts: string[] = [];
  const w = auditData.buildingEnvelope?.wallsAndRoof;
  const inf = auditData.buildingEnvelope?.infiltration;
  const hvac = auditData.hvacSystems;
  const light = auditData.lightingSystems;

  if (w?.wallRValue != null || w?.roofRValue != null) {
    const wall = w.wallRValue != null ? `Wall R-${w.wallRValue}` : "";
    const roof = w.roofRValue != null ? `Roof R-${w.roofRValue}` : "";
    if (wall || roof) parts.push([wall, roof].filter(Boolean).join(", "));
  }
  if (inf?.airLeakageAssessment) {
    parts.push(`Air leakage: ${inf.airLeakageAssessment}`);
  }
  if (hvac?.equipmentInventory?.length) {
    const types = [...new Set(hvac.equipmentInventory.map((e) => e.equipmentType).filter(Boolean))];
    if (types.length) parts.push(`HVAC: ${types.join(", ")}`);
  }
  if (light?.zones?.length) {
    const zones = light.zones.length;
    parts.push(`Lighting zones: ${zones}`);
  }
  if (parts.length === 0) {
    return { title, body: "Complete Building Envelope, HVAC, and Lighting sections in the Input tab to see upgrade details here." };
  }
  return { title, body: parts.join("\n") };
}

/** Build Metrics section from EUI and recommendation totals */
function deriveMetrics(
  auditData: AuditData,
  ecms: ECM[],
  customMeasures: Measure[]
): ReportSectionContent {
  const title = getDefaultTitle("metrics");
  const ub = auditData.utilityBaseline;
  const parts: string[] = [];

  if (ub.calculatedEUI != null) parts.push(`Site EUI: ${ub.calculatedEUI.toFixed(1)} kBtu/sq ft/yr`);
  const totalSavings =
    ecms.reduce((s, e) => s + e.annual_savings_usd, 0) +
    customMeasures.reduce((s, m) => s + (m.estimatedSavings ?? 0), 0);
  const totalCost =
    ecms.reduce((s, e) => s + e.est_cost, 0) +
    customMeasures.reduce((s, m) => s + (m.estimatedCost ?? 0), 0);
  if (totalSavings > 0) parts.push(`Total estimated annual savings: $${totalSavings.toLocaleString()}`);
  if (totalCost > 0) parts.push(`Total estimated cost: $${totalCost.toLocaleString()}`);
  if (ecms.length + customMeasures.length > 0) {
    parts.push(`Recommended measures: ${ecms.length + customMeasures.length}`);
  }
  if (parts.length === 0) {
    return { title, body: "Complete the audit and Refine tab to see metrics here." };
  }
  return { title, body: parts.join("\n") };
}

/** Build Tech Specs from envelope, HVAC, lighting, DHW */
function deriveTechSpecs(auditData: AuditData): ReportSectionContent {
  const title = getDefaultTitle("techSpecs");
  const parts: string[] = [];
  const w = auditData.buildingEnvelope?.wallsAndRoof;
  const win = auditData.buildingEnvelope?.windowsAndDoors;
  const hvac = auditData.hvacSystems;
  const light = auditData.lightingSystems;
  const dhw = auditData.domesticHotWater;

  if (w) {
    if (w.wallInsulationType) parts.push(`Wall insulation: ${w.wallInsulationType}`);
    if (w.wallRValue != null) parts.push(`Wall R-value: ${w.wallRValue}`);
    if (w.roofInsulationType) parts.push(`Roof insulation: ${w.roofInsulationType}`);
    if (w.roofRValue != null) parts.push(`Roof R-value: ${w.roofRValue}`);
  }
  if (win?.windowPaneType) parts.push(`Windows: ${win.windowPaneType} pane`);
  if (win?.frameMaterial) parts.push(`Frame material: ${win.frameMaterial}`);
  hvac?.equipmentInventory?.forEach((eq, i) => {
    const type = eq.equipmentType ?? "Equipment";
    const cap = eq.capacity != null ? ` ${eq.capacity} ${eq.capacityUnit ?? ""}` : "";
    parts.push(`HVAC ${i + 1}: ${type}${cap}`);
  });
  if (hvac?.efficiencyRatings) {
    const r = hvac.efficiencyRatings;
    if (r.seerRating != null) parts.push(`SEER: ${r.seerRating}`);
    if (r.afueRating != null) parts.push(`AFUE: ${r.afueRating}%`);
  }
  light?.zones?.forEach((z) => {
    if (z.zoneName || z.bulbType) {
      parts.push(`Lighting: ${z.zoneName || "Zone"} – ${z.bulbType ?? "—"}, ${z.fixtureCount ?? "—"} fixtures`);
    }
  });
  if (dhw?.heaterDetails?.heaterType) {
    parts.push(`DHW: ${dhw.heaterDetails.heaterType}, ${dhw.heaterDetails.tankCapacity ?? "—"} gal`);
  }
  if (parts.length === 0) {
    return { title, body: "Complete the audit input sections to populate tech specs." };
  }
  return { title, body: parts.join("\n") };
}

/**
 * Get derived content for a report section from audit (and optionally refine) data.
 * Use when reportSectionContent[sectionId] is empty so the report is pre-populated.
 */
export function getDerivedReportContent(
  sectionId: ReportSectionId,
  auditData: AuditData,
  ecms: ECM[],
  customMeasures: Measure[]
): ReportSectionContent {
  switch (sectionId) {
    case "concerns":
      return deriveConcerns(auditData);
    case "energyUse":
      return deriveEnergyUse(auditData);
    case "solutions":
      return deriveSolutions(auditData, ecms, customMeasures);
    case "upgradeDetails":
      return deriveUpgradeDetails(auditData);
    case "metrics":
      return deriveMetrics(auditData, ecms, customMeasures);
    case "techSpecs":
      return deriveTechSpecs(auditData);
    default:
      return { title: getDefaultTitle(sectionId), body: "" };
  }
}

/**
 * Compute ECMs and custom measures for use in getDerivedReportContent.
 * Call once per render (e.g. in ReportSectionPage) and pass to getDerivedReportContent.
 */
export function getReportEcmsAndMeasures(auditData: AuditData, refineData: { recommendedMeasures: Measure[] }) {
  const ecms = runRecommendationEngine(auditData);
  const customMeasures = refineData.recommendedMeasures ?? [];
  return { ecms, customMeasures };
}
