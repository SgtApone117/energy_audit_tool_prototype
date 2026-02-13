"use client";

import { useMemo } from "react";
import { useAudit } from "@/lib/audit-context";
import {
  calculate_building_eui,
  getEUIDataEntryWarning,
} from "@/lib/fuel-converter";
import {
  getTotalEnvelopeSavingsFromAudit,
  getPredictedEUI,
} from "@/lib/building-envelope-calculator";
import {
  createEmptyUtilityBillRecord,
  createTwelveMonthsUtilityBillRecords,
  type UtilityBillRecord,
  type UtilityBillFuelType,
} from "@/lib/audit-types";
import { cn } from "@/lib/utils";
import { Trash2, Plus, Calendar, AlertTriangle } from "lucide-react";

const FUEL_OPTIONS: { value: UtilityBillFuelType; label: string }[] = [
  { value: "electric", label: "Electric" },
  { value: "natural_gas", label: "Natural Gas" },
  { value: "no_2_oil", label: "No. 2 Oil" },
  { value: "propane", label: "Propane" },
];

export function UtilityBillRecordsTable() {
  const { auditData, updateField } = useAudit();
  const records = auditData.utilityBaseline.utilityBillRecords ?? [];
  const totalSqFt = auditData.buildingMetadata.dimensions.totalGrossSqFt;
  const primaryUseType = auditData.buildingMetadata.propertyDetails.primaryUseType;

  const { totalKbtu, eui } = useMemo(
    () => calculate_building_eui(records, totalSqFt),
    [records, totalSqFt]
  );

  const envelopeSavedKBTU = useMemo(
    () => getTotalEnvelopeSavingsFromAudit(auditData.buildingEnvelope),
    [auditData.buildingEnvelope]
  );

  const predictedEUI = useMemo(
    () => getPredictedEUI(totalKbtu, envelopeSavedKBTU, totalSqFt),
    [totalKbtu, envelopeSavedKBTU, totalSqFt]
  );

  const dataEntryWarning = useMemo(
    () => getEUIDataEntryWarning(eui, primaryUseType),
    [eui, primaryUseType]
  );

  const setRecords = (next: UtilityBillRecord[]) => {
    updateField("utilityBaseline.utilityBillRecords", next);
  };

  const handleInitialize12Months = () => {
    setRecords(createTwelveMonthsUtilityBillRecords("electric"));
  };

  const handleAddRecord = () => {
    setRecords([...records, createEmptyUtilityBillRecord(undefined, undefined, "electric")]);
  };

  const handleRemoveRecord = (id: string) => {
    setRecords(records.filter((r) => r.id !== id));
  };

  const handleUpdateRecord = (id: string, data: Partial<UtilityBillRecord>) => {
    setRecords(
      records.map((r) => (r.id === id ? { ...r, ...data } : r))
    );
  };

  return (
    <div className="space-y-4">
      {/* Live summary: Annual Baseline kBtu, Envelope savings, New Predicted EUI */}
      <div className="p-4 rounded-lg bg-card border space-y-3">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <span className="text-xs font-medium text-muted-foreground block">Annual Baseline kBTU</span>
            <span className="text-xl font-semibold text-foreground">{totalKbtu.toLocaleString()}</span>
            <p className="text-xs text-muted-foreground mt-0.5">Last 12 months</p>
          </div>
          <div>
            <span className="text-xs font-medium text-muted-foreground block">EUI (kBTU/ft²/yr)</span>
            {eui !== null ? (
              <span className="text-xl font-semibold text-foreground">{eui}</span>
            ) : (
              <span className="text-sm text-muted-foreground">
                {totalSqFt == null || totalSqFt <= 0
                  ? "Enter total square footage in Building Metadata"
                  : "Add usage data"}
              </span>
            )}
          </div>
          <div>
            <span className="text-xs font-medium text-muted-foreground block">Saved kBTU (envelope)</span>
            <span className="text-xl font-semibold text-emerald-600">{envelopeSavedKBTU.toLocaleString()}</span>
            <p className="text-xs text-muted-foreground mt-0.5">Insulation + air sealing</p>
          </div>
          <div>
            <span className="text-xs font-medium text-muted-foreground block">New Predicted EUI</span>
            {predictedEUI.newPredictedEUI !== null ? (
              <span className="text-xl font-semibold text-foreground">{predictedEUI.newPredictedEUI} kBTU/ft²/yr</span>
            ) : (
              <span className="text-sm text-muted-foreground">
                {totalSqFt == null || totalSqFt <= 0 ? "Need sqft" : "—"}
              </span>
            )}
            {predictedEUI.newPredictedEUI != null && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {predictedEUI.newPredictedKBTU.toLocaleString()} kBTU/yr
              </p>
            )}
          </div>
        </div>
      </div>

      {dataEntryWarning && (
        <div
          role="alert"
          className="flex items-start gap-2 p-3 rounded-lg border border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-200"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{dataEntryWarning}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold text-foreground">Utility bill records</h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Month range, fuel type, usage, cost. Peak demand for electric only.
          </p>
        </div>
        <div className="flex gap-2">
          {records.length === 0 && (
            <button
              onClick={handleInitialize12Months}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium",
                "bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
              )}
            >
              <Calendar className="h-4 w-4" />
              Initialize 12 months
            </button>
          )}
          <button
            onClick={handleAddRecord}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium",
              "bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            )}
          >
            <Plus className="h-4 w-4" />
            Add row
          </button>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="border rounded-lg p-8 text-center bg-muted/30">
          <p className="text-sm font-medium text-foreground mb-1">No utility bill records yet</p>
          <p className="text-xs text-muted-foreground">
            Click &quot;Initialize 12 months&quot; or &quot;Add row&quot; to start.
          </p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground w-28">Month start</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground w-28">Month end</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground w-32">Fuel type</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Usage</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Cost ($)</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Demand (kW)</th>
                <th className="px-3 py-2 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {records.map((row) => (
                <tr key={row.id} className="bg-background hover:bg-muted/30 transition-colors">
                  <td className="px-3 py-2">
                    <input
                      type="date"
                      value={row.month_start}
                      onChange={(e) => handleUpdateRecord(row.id, { month_start: e.target.value })}
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="date"
                      value={row.month_end}
                      onChange={(e) => handleUpdateRecord(row.id, { month_end: e.target.value })}
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={row.fuel_type}
                      onChange={(e) =>
                        handleUpdateRecord(row.id, {
                          fuel_type: e.target.value as UtilityBillFuelType,
                          demand_kw: e.target.value === "electric" ? row.demand_kw : null,
                        })
                      }
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                    >
                      {FUEL_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      value={row.usage ?? ""}
                      onChange={(e) =>
                        handleUpdateRecord(row.id, {
                          usage: e.target.value ? parseFloat(e.target.value) : null,
                        })
                      }
                      min={0}
                      step="any"
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                      placeholder={row.fuel_type === "electric" ? "kWh" : row.fuel_type === "natural_gas" ? "CCF" : "Gal"}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      value={row.cost ?? ""}
                      onChange={(e) =>
                        handleUpdateRecord(row.id, {
                          cost: e.target.value ? parseFloat(e.target.value) : null,
                        })
                      }
                      min={0}
                      step="0.01"
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                      placeholder="$"
                    />
                  </td>
                  <td className="px-3 py-2">
                    {row.fuel_type === "electric" ? (
                      <input
                        type="number"
                        value={row.demand_kw ?? ""}
                        onChange={(e) =>
                          handleUpdateRecord(row.id, {
                            demand_kw: e.target.value ? parseFloat(e.target.value) : null,
                          })
                        }
                        min={0}
                        step="0.1"
                        className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                        placeholder="kW"
                      />
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => handleRemoveRecord(row.id)}
                      className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Remove row"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
