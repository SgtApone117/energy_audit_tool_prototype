"use client";

import { cn } from "@/lib/utils";
import type { ProviderOption } from "@/lib/connecticut-utilities";

interface UtilityProviderSelectProps {
  label: string;
  value: string | null;
  options: ProviderOption[];
  onChange: (value: string) => void;
  otherValue?: string;
  onOtherChange?: (value: string) => void;
  className?: string;
  required?: boolean;
}

export function UtilityProviderSelect({
  label,
  value,
  options,
  onChange,
  otherValue = "",
  onOtherChange,
  className,
  required = false,
}: UtilityProviderSelectProps) {
  const showOtherInput = value === "other";

  return (
    <div className={cn("space-y-2", className)}>
      <label className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
      >
        <option value="">Select provider...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {showOtherInput && onOtherChange && (
        <input
          type="text"
          value={otherValue}
          onChange={(e) => onOtherChange(e.target.value)}
          placeholder="Enter provider name"
          className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm mt-2"
        />
      )}
    </div>
  );
}
