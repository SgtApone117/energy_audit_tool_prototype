"use client";

import { useAudit } from "@/lib/audit-context";
import { getFieldHelp } from "@/lib/audit-field-help";
import { HelpCircle, Lightbulb, Target, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function FieldHelpPanel() {
  const { focusedField } = useAudit();

  const help = focusedField ? getFieldHelp(focusedField) : null;

  if (!help) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <HelpCircle className="h-4 w-4" />
            Field Help
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center text-muted-foreground">
            <HelpCircle className="h-12 w-12 mx-auto mb-4 opacity-20" />
            <p className="text-sm">
              Click on any field or its help icon to see guidance here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-foreground flex items-center gap-2">
          <HelpCircle className="h-4 w-4" />
          Field Help
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Field Name */}
        <div>
          <h3 className="text-lg font-semibold text-foreground">{help.label}</h3>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {help.description}
          </p>
        </div>

        {/* Tips */}
        {help.tips && help.tips.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Tips
            </h4>
            <ul className="space-y-2">
              {help.tips.map((tip, index) => (
                <li
                  key={index}
                  className="flex gap-2 text-sm text-muted-foreground"
                >
                  <span className="text-amber-500 flex-shrink-0">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Acceptable Range */}
        {help.range && (
          <div
            className={cn(
              "rounded-lg border p-3",
              "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800"
            )}
          >
            <h4 className="text-sm font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2">
              <Target className="h-4 w-4" />
              Acceptable Range
            </h4>
            <p className="mt-1 text-sm text-blue-600 dark:text-blue-400">
              {help.range}
            </p>
          </div>
        )}

        {/* Example */}
        {help.example && (
          <div
            className={cn(
              "rounded-lg border p-3",
              "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800"
            )}
          >
            <h4 className="text-sm font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Example
            </h4>
            <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-400 font-mono">
              {help.example}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
