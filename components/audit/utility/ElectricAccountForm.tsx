"use client";

import { useAudit } from "@/lib/audit-context";
import { cn } from "@/lib/utils";
import {
  getElectricProviderOptions,
  getElectricRateScheduleOptions,
} from "@/lib/connecticut-utilities";
import { UtilityProviderSelect } from "./UtilityProviderSelect";

export function ElectricAccountForm() {
  const { auditData, updateField } = useAudit();
  const account = auditData.utilityBaseline.electricAccount;

  const providerOptions = getElectricProviderOptions();
  const rateOptions = getElectricRateScheduleOptions(account.provider);

  return (
    <div className="p-4 rounded-lg border bg-card">
      <h4 className="text-sm font-semibold text-foreground mb-4">
        Electric Account Information
      </h4>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UtilityProviderSelect
          label="Electric Provider"
          value={account.provider}
          options={providerOptions}
          onChange={(value) =>
            updateField("utilityBaseline.electricAccount.provider", value || null)
          }
          otherValue={account.providerOther}
          onOtherChange={(value) =>
            updateField("utilityBaseline.electricAccount.providerOther", value)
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
              updateField("utilityBaseline.electricAccount.accountNumber", e.target.value)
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
              updateField("utilityBaseline.electricAccount.meterId", e.target.value)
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
                "utilityBaseline.electricAccount.rateSchedule",
                e.target.value || null
              )
            }
            disabled={!account.provider || rateOptions.length === 0}
            className={cn(
              "w-full h-9 px-3 rounded-md border border-input bg-background text-sm",
              (!account.provider || rateOptions.length === 0) && "opacity-50"
            )}
          >
            <option value="">
              {account.provider ? "Select rate schedule..." : "Select provider first"}
            </option>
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
                  "utilityBaseline.electricAccount.rateScheduleOther",
                  e.target.value
                )
              }
              placeholder="Enter rate schedule name"
              className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm mt-2"
            />
          )}
        </div>
      </div>
    </div>
  );
}
