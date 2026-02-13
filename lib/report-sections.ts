/**
 * Fixed report sections (Snugg Pro-style): order and labels for the Report tab.
 * Used for left sidebar nav and page progress.
 */

export const REPORT_SECTION_IDS = [
  "cover",
  "concerns",
  "energyUse",
  "solutions",
  "upgradeDetails",
  "healthSafety",
  "additionalNotes",
  "financing",
  "metrics",
  "techSpecs",
  "glossary",
] as const;

export type ReportSectionId = (typeof REPORT_SECTION_IDS)[number];

export interface ReportSectionConfig {
  id: ReportSectionId;
  label: string;
}

export const REPORT_SECTIONS: ReportSectionConfig[] = [
  { id: "cover", label: "Cover" },
  { id: "concerns", label: "Concerns" },
  { id: "energyUse", label: "Energy Use" },
  { id: "solutions", label: "Solutions" },
  { id: "upgradeDetails", label: "Upgrade Details" },
  { id: "healthSafety", label: "Health & Safety" },
  { id: "additionalNotes", label: "Additional Notes" },
  { id: "financing", label: "Financing" },
  { id: "metrics", label: "Metrics" },
  { id: "techSpecs", label: "Tech Specs" },
  { id: "glossary", label: "Glossary" },
];

export function getReportSectionIndex(id: ReportSectionId): number {
  const i = REPORT_SECTION_IDS.indexOf(id);
  return i >= 0 ? i : 0;
}

export function getReportSectionId(index: number): ReportSectionId {
  const id = REPORT_SECTION_IDS[index];
  return id ?? REPORT_SECTION_IDS[0];
}
