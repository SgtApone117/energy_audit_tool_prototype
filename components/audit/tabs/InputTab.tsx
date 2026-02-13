"use client";

import { Info } from "lucide-react";

interface InputTabProps {
  children?: React.ReactNode;
}

export function InputTab({ children }: InputTabProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header note explaining Input tab purpose */}
      <div className="px-4 py-3 bg-blue-50 dark:bg-blue-950/30 border-b">
        <div className="flex items-start gap-2 text-sm">
          <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="text-blue-700 dark:text-blue-300">
            <span className="font-medium">Input Tab:</span> Enter existing values of the home for base calculations.
            Complete each section to establish the baseline for your energy audit.
          </p>
        </div>
      </div>

      {/* Render children (AuditSidebar sections) */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
