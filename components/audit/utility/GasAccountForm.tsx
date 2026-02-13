"use client";

import { useAudit } from "@/lib/audit-context";
import {
  getGasProviderOptions,
  getGasRateScheduleOptions,
} from "@/lib/connecticut-utilities";
import { UtilityProviderSelect } from "./UtilityProviderSelect";

export function GasAccountForm() {
  const { auditData, updateField } = useAudit();
  const account = auditData.utilityBaseline.gasAccount;
  const primaryFuelType = auditData.utilityBaseline.primaryFuelType;

  const providerOptions = getGasProviderOptions();
  const rateOptions = getGasRateScheduleOptions();

  // For non-natural-gas fuels, we don't show provider selection
  const isNaturalGas = primaryFuelType === "natural_gas";
  const isPropaneOrOil = primaryFuelType === "propane" || primaryFuelType === "oil";

  const getFuelLabel = () => {
    switch (primaryFuelType) {
      case "propane":
        return "Propane Supplier Information";
      case "oil":
        return "Heating Oil Supplier Information";
      default:
        return "Gas Account Information";
    }
  };

  return (
    <div className="p-4 rounded-lg border bg-card">
      <h4 className="text-sm font-semibold text-foreground mb-4">
        {getFuelLabel()}
      </h4>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isNaturalGas ? (
          <>
            <UtilityProviderSelect
              label="Gas Provider"
              value={account.provider}
              options={providerOptions}
              onChange={(value) =>
                updateField("utilityBaseline.gasAccount.provider", value || null)
              }
              otherValue={account.providerOther}
              onOtherChange={(value) =>
                updateField("utilityBaseline.gasAccount.providerOther", value)
              }
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Account Number
              </label>
              <input
                type="text"
                value={account.accountNumber}
                onChange={(e) =>
                  updateField("utilityBaseline.gasAccount.accountNumber", e.target.value)
                }
                placeholder="Enter account number"
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Meter ID</label>
              <input
                type="text"
                value={account.meterId}
                onChange={(e) =>
                  updateField("utilityBaseline.gasAccount.meterId", e.target.value)
                }
                placeholder="Enter meter ID"
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Rate Schedule
              </label>
              <select
                value={account.rateSchedule || ""}
                onChange={(e) =>
                  updateField(
                    "utilityBaseline.gasAccount.rateSchedule",
                    e.target.value || null
                  )
                }
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              >
                <option value="">Select rate schedule...</option>
                {rateOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {account.rateSchedule === "other" && (
                <input
                  type="text"
                  value={account.rateScheduleOther}
                  onChange={(e) =>
                    updateField(
                      "utilityBaseline.gasAccount.rateScheduleOther",
                      e.target.value
                    )
                  }
                  placeholder="Enter rate schedule name"
                  className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm mt-2"
                />
              )}
            </div>
          </>
        ) : isPropaneOrOil ? (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Supplier Name
              </label>
              <input
                type="text"
                value={account.providerOther}
                onChange={(e) =>
                  updateField("utilityBaseline.gasAccount.providerOther", e.target.value)
                }
                placeholder={`Enter ${primaryFuelType} supplier name`}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Account Number (optional)
              </label>
              <input
                type="text"
                value={account.accountNumber}
                onChange={(e) =>
                  updateField("utilityBaseline.gasAccount.accountNumber", e.target.value)
                }
                placeholder="Enter account number"
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
