"use client";

import { cn } from "@/lib/utils";
import { useAudit } from "@/lib/audit-context";
import { HelpCircle } from "lucide-react";

interface TextareaFieldProps {
  path: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  required?: boolean;
}

export function TextareaField({
  path,
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  className,
  required,
}: TextareaFieldProps) {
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
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocusedField(path)}
        placeholder={placeholder}
        rows={rows}
        className={cn(
          "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
          "ring-offset-background placeholder:text-muted-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "resize-none"
        )}
      />
    </div>
  );
}
