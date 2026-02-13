"use client";

import { useAudit } from "@/lib/audit-context";
import { RepeatableSection, TextField, TextareaField } from "../fields";
import type { ConcernEntry } from "@/lib/audit-types";

export function Concerns() {
  const { auditData, addConcern, removeConcern, updateConcern } = useAudit();
  const data = auditData.concerns;

  return (
    <div className="space-y-6">
      <RepeatableSection
        title=""
        items={data.entries}
        onAdd={addConcern}
        onRemove={removeConcern}
        addLabel="Add Concern"
        emptyMessage="No concerns documented yet. Add concerns observed during the audit."
        renderItem={(item, index) => {
          const concern = item as ConcernEntry;
          return (
            <div className="space-y-4">
              <h4 className="font-medium text-foreground">Concern #{index + 1}</h4>
              <TextField
                path={`concerns.entries.${index}.summary`}
                label="Summary"
                value={concern.summary}
                onChange={(v) => updateConcern(concern.id, "summary", v)}
                placeholder="Brief description of the concern"
              />
              <TextareaField
                path={`concerns.entries.${index}.detail`}
                label="Detail"
                value={concern.detail}
                onChange={(v) => updateConcern(concern.id, "detail", v)}
                placeholder="Detailed explanation, observations, and recommendations..."
                rows={4}
              />
            </div>
          );
        }}
      />
    </div>
  );
}
