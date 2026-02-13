"use client";

import { useAudit } from "@/lib/audit-context";
import { Zap, Flame, Droplet, ChevronDown, ChevronUp, Receipt } from "lucide-react";
import { useState } from "react";
import { getPrimaryFuelTypeOptions } from "@/lib/connecticut-utilities";
import {
  ElectricAccountForm,
  ElectricDataTable,
  GasAccountForm,
  GasDataTable,
  WaterAccountForm,
  WaterDataTable,
  UtilitySummaryCard,
  UtilityBillRecordsTable,
} from "../utility";

export function UtilityBaseline() {
  const { auditData, updateField } = useAudit();
  const data = auditData.utilityBaseline;

  const [waterExpanded, setWaterExpanded] = useState(false);

  const primaryFuelOptions = getPrimaryFuelTypeOptions();
  const showFuelSection = data.primaryFuelType && data.primaryFuelType !== "electric";

  return (
    <div className="space-y-8">
      {/* Utility Bill module: unified records with live EUI / total kBtu */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Receipt className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Utility Bill</h2>
            <p className="text-sm text-muted-foreground">
              Enter monthly records by fuel type. EUI and total annual kBtu update as you edit.
            </p>
          </div>
        </div>
        <UtilityBillRecordsTable />
      </section>

      {/* Summary Card (legacy electric/gas/water) */}
      <UtilitySummaryCard />

      {/* Section 1: Electric */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
            <Zap className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Electric Utility
            </h2>
            <p className="text-sm text-muted-foreground">
              Required - Enter account information and 12 months of billing data
            </p>
          </div>
        </div>

        <ElectricAccountForm />
        <ElectricDataTable />
      </section>

      {/* Section 2: Primary Fuel Type Selection */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
            <Flame className="h-5 w-5 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Primary Heating Fuel
            </h2>
            <p className="text-sm text-muted-foreground">
              Select the primary fuel source for space and water heating
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg border bg-card">
          <label className="text-sm font-medium text-foreground block mb-2">
            Primary Fuel Type
          </label>
          <select
            value={data.primaryFuelType || ""}
            onChange={(e) =>
              updateField("utilityBaseline.primaryFuelType", e.target.value || null)
            }
            className="w-full max-w-md h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="">Select fuel type...</option>
            {primaryFuelOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {data.primaryFuelType && (
            <p className="text-xs text-muted-foreground mt-2">
              {primaryFuelOptions.find((o) => o.value === data.primaryFuelType)?.description}
            </p>
          )}
        </div>
      </section>

      {/* Section 3: Fuel Data (if not all-electric) */}
      {showFuelSection && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <Flame className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {data.primaryFuelType === "natural_gas"
                  ? "Natural Gas"
                  : data.primaryFuelType === "propane"
                  ? "Propane"
                  : data.primaryFuelType === "oil"
                  ? "Heating Oil"
                  : "Fuel"}{" "}
                Usage
              </h2>
              <p className="text-sm text-muted-foreground">
                Enter account information and 12 months of delivery/billing data
              </p>
            </div>
          </div>

          <GasAccountForm />
          <GasDataTable />
        </section>
      )}

      {/* Section 4: Water (Collapsible) */}
      <section className="space-y-4">
        <button
          onClick={() => setWaterExpanded(!waterExpanded)}
          className="w-full flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Droplet className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-left">
              <h2 className="text-lg font-semibold text-foreground">
                Water Utility
              </h2>
              <p className="text-sm text-muted-foreground">
                Optional - Enter water usage data for comprehensive analysis
              </p>
            </div>
          </div>
          {waterExpanded ? (
            <ChevronUp className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          )}
        </button>

        {waterExpanded && (
          <div className="space-y-4 pl-4 border-l-2 border-blue-200 dark:border-blue-800">
            <WaterAccountForm />
            <WaterDataTable />
          </div>
        )}
      </section>
    </div>
  );
}
