"use client";

import { useAudit } from "@/lib/audit-context";
import { XCircle, RotateCcw, Trash2 } from "lucide-react";

export function DeclinedMeasures() {
  const { refineData, removeDeclinedMeasure, restoreMeasure } = useAudit();
  const measures = refineData.declinedMeasures;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Declined Measures
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Measures that were considered but not recommended
        </p>
      </div>

      {measures.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
          <XCircle className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-1">
            No declined measures
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Measures that are not recommended will appear here with the reason for declining.
          </p>
        </div>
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
                    <span className="text-xs font-medium px-2 py-1 rounded bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                      Declined
                    </span>
                    <span className="text-sm font-medium text-foreground truncate">
                      {measure.name || "Untitled Measure"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {measure.category || "No category"} • {measure.description || "No description"}
                  </p>
                  {measure.declineReason && (
                    <div className="text-xs bg-muted/50 rounded p-2">
                      <span className="font-medium">Reason:</span> {measure.declineReason}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => restoreMeasure(measure.id)}
                    className="p-1.5 text-muted-foreground hover:text-primary transition-colors"
                    title="Restore measure"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => removeDeclinedMeasure(measure.id)}
                    className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                    title="Delete measure"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
