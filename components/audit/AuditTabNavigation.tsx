"use client";

import { cn } from "@/lib/utils";
import { useAudit } from "@/lib/audit-context";
import type { AuditTab } from "@/lib/audit-types";
import { Edit3, Cpu, Sparkles, FileText } from "lucide-react";

interface TabConfig {
  id: AuditTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  sublabel?: string;
}

const TABS: TabConfig[] = [
  { id: "input", label: "Input", icon: Edit3 },
  { id: "recommendations", label: "Recommendations", icon: Cpu, sublabel: "CT PSD Engine" },
  { id: "refine", label: "Refine", icon: Sparkles },
  { id: "report", label: "Report", icon: FileText },
];

export function AuditTabNavigation() {
  const { activeTab, setActiveTab, engineResult } = useAudit();

  return (
    <div className="border-b bg-card">
      <nav className="flex gap-1 px-4" aria-label="Audit tabs">
        {TABS.map((tab, index) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const engineCount = tab.id === "recommendations" && engineResult
            ? engineResult.ecms.filter((e) => e.accepted).length
            : null;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors relative",
                "hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
              aria-selected={isActive}
              role="tab"
            >
              <span className="flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold bg-muted text-muted-foreground">
                {index + 1}
              </span>
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              {engineCount !== null && engineCount > 0 && (
                <span className="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  {engineCount}
                </span>
              )}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
