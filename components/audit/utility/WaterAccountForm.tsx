"use client";

import { useAudit } from "@/lib/audit-context";
import { getWaterProviderOptions } from "@/lib/connecticut-utilities";
import { UtilityProviderSelect } from "./UtilityProviderSelect";

export function WaterAccountForm() {
  const { auditData, updateField } = useAudit();
  const account = auditData.utilityBaseline.waterAccount;

  const providerOptions = getWaterProviderOptions();

  return (
    <div className="p-4 rounded-lg border bg-card">
      <h4 className="text-sm font-semibold text-foreground mb-4">
        Water Account Information
      </h4>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UtilityProviderSelect
          label="Water Provider"
          value={account.provider}
          options={providerOptions}
          onChange={(value) =>
            updateField("utilityBaseline.waterAccount.provider", value || null)
          }
          otherValue={account.providerOther}
          onOtherChange={(value) =>
            updateField("utilityBaseline.waterAccount.providerOther", value)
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
              updateField("utilityBaseline.waterAccount.accountNumber", e.target.value)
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
              updateField("utilityBaseline.waterAccount.meterId", e.target.value)
            }
            placeholder="Enter meter ID"
            className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
          />
        </div>
      </div>
    </div>
  );
}
