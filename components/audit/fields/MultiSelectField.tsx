"use client";

import { cn } from "@/lib/utils";
import { useAudit } from "@/lib/audit-context";
import { HelpCircle, Check } from "lucide-react";

export interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectFieldProps {
  path: string;
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: MultiSelectOption[];
  className?: string;
  required?: boolean;
}

export function MultiSelectField({
  path,
  label,
  value,
  onChange,
  options,
  className,
  required,
}: MultiSelectFieldProps) {
  const { setFocusedField } = useAudit();

  const toggleOption = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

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
        className="flex flex-wrap gap-2"
        role="group"
        onFocus={() => setFocusedField(path)}
      >
        {options.map((option) => {
          const isSelected = value.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggleOption(option.value)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-sm font-medium transition-colors",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background text-foreground hover:bg-accent"
              )}
            >
              {isSelected && <Check className="h-3.5 w-3.5" />}
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
