"use client";

import { cn } from "@/lib/utils";
import { useAudit } from "@/lib/audit-context";
import { HelpCircle } from "lucide-react";

interface ToggleFieldProps {
  path: string;
  label: string;
  value: boolean | null;
  onChange: (value: boolean | null) => void;
  className?: string;
  required?: boolean;
  showNa?: boolean;
}

export function ToggleField({
  path,
  label,
  value,
  onChange,
  className,
  required,
  showNa = false,
}: ToggleFieldProps) {
  const { setFocusedField } = useAudit();

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground flex items-center gap-1">
          {label}
          {required && <span className="text-destructive">*</span>}
        </label>
        <button
          type="button"
          onClick={() => setFocusedField(path)}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label={`Help for ${label}`}
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </div>
      <div
        className="flex gap-2"
        role="radiogroup"
        onFocus={() => setFocusedField(path)}
      >
        <button
          type="button"
          onClick={() => onChange(true)}
          className={cn(
            "flex-1 h-10 rounded-md border text-sm font-medium transition-colors",
            value === true
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input bg-background text-foreground hover:bg-accent"
          )}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={cn(
            "flex-1 h-10 rounded-md border text-sm font-medium transition-colors",
            value === false
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input bg-background text-foreground hover:bg-accent"
          )}
        >
          No
        </button>
        {showNa && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className={cn(
              "flex-1 h-10 rounded-md border text-sm font-medium transition-colors",
              value === null
                ? "border-muted-foreground bg-muted text-muted-foreground"
                : "border-input bg-background text-foreground hover:bg-accent"
            )}
          >
            N/A
          </button>
        )}
      </div>
    </div>
  );
}
