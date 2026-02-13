"use client";

import { useAudit } from "@/lib/audit-context";
import { RecommendedMeasures } from "../refine/RecommendedMeasures";
import { AuditNotes } from "../refine/AuditNotes";
import { DeclinedMeasures } from "../refine/DeclinedMeasures";

export function RefineTab() {
  const { activeRefineSection } = useAudit();

  return (
    <div className="max-w-4xl mx-auto p-6">
      {activeRefineSection === "recommendedMeasures" && <RecommendedMeasures />}
      {activeRefineSection === "notes" && <AuditNotes />}
      {activeRefineSection === "declinedMeasures" && <DeclinedMeasures />}
    </div>
  );
}
