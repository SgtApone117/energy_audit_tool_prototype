"use client";

import { useAudit } from "@/lib/audit-context";
import { cn } from "@/lib/utils";
import { Trash2, Plus, Calendar } from "lucide-react";
import type { GasUtilityEntry, GasUsageUnit } from "@/lib/audit-types";
import { createTwelveMonthsOfGasEntries } from "@/lib/audit-types";

const MONTH_OPTIONS = [
  { value: "", label: "Select month" },
  { value: "January", label: "January" },
  { value: "February", label: "February" },
  { value: "March", label: "March" },
  { value: "April", label: "April" },
  { value: "May", label: "May" },
  { value: "June", label: "June" },
  { value: "July", label: "July" },
  { value: "August", label: "August" },
  { value: "September", label: "September" },
  { value: "October", label: "October" },
  { value: "November", label: "November" },
  { value: "December", label: "December" },
];

export function GasDataTable() {
  const { auditData, updateField } = useAudit();
  const entries = auditData.utilityBaseline.gas;
  const primaryFuelType = auditData.utilityBaseline.primaryFuelType;

  const getUsageLabel = () => {
    switch (primaryFuelType) {
      case "propane":
        return "Usage (Gallons)";
      case "oil":
        return "Usage (Gallons)";
      default:
        return "Usage";
    }
  };

  const getUsageUnit = () => {
    switch (primaryFuelType) {
      case "propane":
        return "gal";
      case "oil":
        return "gal";
      default:
        return "therms";
    }
  };

  const getFuelLabel = () => {
    switch (primaryFuelType) {
      case "propane":
        return "Propane";
      case "oil":
        return "Heating Oil";
      default:
        return "Natural Gas";
    }
  };

  const handleInitialize12Months = () => {
    const newEntries = createTwelveMonthsOfGasEntries();
    updateField("utilityBaseline.gas", newEntries);
  };

  const handleAddEntry = () => {
    const newEntry: GasUtilityEntry = {
      id: Math.random().toString(36).substring(2, 11),
      month: "",
      year: new Date().getFullYear(),
      usage: null,
      cost: null,
      usageUnit: primaryFuelType === "natural_gas" ? "therms" : "therms",
      billingDays: null,
    };
    updateField("utilityBaseline.gas", [...entries, newEntry]);
  };

  const handleRemoveEntry = (id: string) => {
    updateField(
      "utilityBaseline.gas",
      entries.filter((e) => e.id !== id)
    );
  };

  const handleUpdateEntry = (id: string, field: keyof GasUtilityEntry, value: unknown) => {
    updateField(
      "utilityBaseline.gas",
      entries.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold text-foreground">
            {getFuelLabel()} Usage Data
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Enter 12 months of {getFuelLabel().toLowerCase()} delivery/billing data
          </p>
        </div>
        <div className="flex gap-2">
          {entries.length === 0 && (
            <button
              onClick={handleInitialize12Months}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium",
                "bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
              )}
            >
              <Calendar className="h-4 w-4" />
              Initialize 12 Months
            </button>
          )}
          <button
            onClick={handleAddEntry}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium",
              "bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            )}
          >
            <Plus className="h-4 w-4" />
            Add Row
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="border rounded-lg p-8 text-center bg-muted/30">
          <p className="text-sm font-medium text-foreground mb-1">
            No {getFuelLabel().toLowerCase()} entries yet
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            Click &quot;Initialize 12 Months&quot; to pre-populate entries or add rows manually.
          </p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground w-32">
                  Month
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground w-20">
                  Year
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  {getUsageLabel()}
                </th>
                {primaryFuelType === "natural_gas" && (
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground w-24">
                    Unit
                  </th>
                )}
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Cost ($)
                </th>
                <th className="px-3 py-2 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="bg-background hover:bg-muted/30 transition-colors"
                >
                  <td className="px-3 py-2">
                    <select
                      value={entry.month}
                      onChange={(e) =>
                        handleUpdateEntry(entry.id, "month", e.target.value)
                      }
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                    >
                      {MONTH_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      value={entry.year || ""}
                      onChange={(e) =>
                        handleUpdateEntry(
                          entry.id,
                          "year",
                          e.target.value ? parseInt(e.target.value, 10) : new Date().getFullYear()
                        )
                      }
                      min={2000}
                      max={2100}
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      value={entry.usage ?? ""}
                      onChange={(e) =>
                        handleUpdateEntry(
                          entry.id,
                          "usage",
                          e.target.value ? parseFloat(e.target.value) : null
                        )
                      }
                      min={0}
                      step="0.1"
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                      placeholder={getUsageUnit()}
                    />
                  </td>
                  {primaryFuelType === "natural_gas" && (
                    <td className="px-3 py-2">
                      <select
                        value={entry.usageUnit}
                        onChange={(e) =>
                          handleUpdateEntry(entry.id, "usageUnit", e.target.value as GasUsageUnit)
                        }
                        className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                      >
                        <option value="therms">Therms</option>
                        <option value="ccf">CCF</option>
                      </select>
                    </td>
                  )}
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      value={entry.cost ?? ""}
                      onChange={(e) =>
                        handleUpdateEntry(
                          entry.id,
                          "cost",
                          e.target.value ? parseFloat(e.target.value) : null
                        )
                      }
                      min={0}
                      step="0.01"
                      className="w-full h-8 px-2 rounded border border-input bg-background text-sm"
                      placeholder="$"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => handleRemoveEntry(entry.id)}
                      className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Remove entry"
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
