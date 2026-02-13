"use client";

import { cn } from "@/lib/utils";
import { JOB_STAGES, STAGE_ORDER, type JobStage } from "@/lib/job-stages";
import { LayoutGrid, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StageSidebarProps {
  selectedStage: JobStage | "all";
  onStageSelect: (stage: JobStage | "all") => void;
  stageCounts: Record<JobStage, number>;
  totalCount: number;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function StageSidebar({
  selectedStage,
  onStageSelect,
  stageCounts,
  totalCount,
  collapsed = false,
  onToggleCollapse,
}: StageSidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col border-r bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 border-b">
        {!collapsed && (
          <h2 className="text-sm font-semibold text-sidebar-foreground">
            Job Stages
          </h2>
        )}
        {onToggleCollapse && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-8 w-8 shrink-0"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
            <span className="sr-only">
              {collapsed ? "Expand sidebar" : "Collapse sidebar"}
            </span>
          </Button>
        )}
      </div>

      {/* Stage Navigation */}
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {/* All Jobs */}
          <li>
            <button
              type="button"
              onClick={() => onStageSelect("all")}
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                selectedStage === "all"
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">All Jobs</span>
                  <span className="text-xs text-muted-foreground">
                    {totalCount}
                  </span>
                </>
              )}
            </button>
          </li>

          {/* Divider */}
          <li className="py-2">
            <div className="border-t" />
          </li>

          {/* Stage Items */}
          {STAGE_ORDER.filter(stage => stage !== "archived").map((stageId) => {
            const stage = JOB_STAGES[stageId];
            const count = stageCounts[stageId] || 0;
            const Icon = stage.icon;

            return (
              <li key={stageId}>
                <button
                  type="button"
                  onClick={() => onStageSelect(stageId)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    selectedStage === stageId
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                  title={collapsed ? stage.label : undefined}
                >
                  <span className={cn("shrink-0", stage.textColor)}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left truncate">
                        {stage.label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {count}
                      </span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Sidebar Footer - Help Links */}
      {!collapsed && (
        <div className="border-t p-4 space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Resources
          </h3>
          <a
            href="#"
            className="block text-sm text-sidebar-foreground hover:text-sidebar-primary transition-colors"
          >
            Quick Tips
          </a>
          <a
            href="#"
            className="block text-sm text-sidebar-foreground hover:text-sidebar-primary transition-colors"
          >
            Watch Video Tour
          </a>
          <a
            href="#"
            className="block text-sm text-sidebar-foreground hover:text-sidebar-primary transition-colors"
          >
            Talk to Sales
          </a>
        </div>
      )}
    </aside>
  );
}

// Mobile version - horizontal scrollable stages
export function MobileStageFilter({
  selectedStage,
  onStageSelect,
  stageCounts,
  totalCount,
}: Omit<StageSidebarProps, "collapsed" | "onToggleCollapse">) {
  return (
    <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
      {/* All Jobs Chip */}
      <button
        type="button"
        onClick={() => onStageSelect("all")}
        className={cn(
          "flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors border",
          selectedStage === "all"
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-background text-foreground border-input hover:bg-accent"
        )}
      >
        <LayoutGrid className="h-3.5 w-3.5" />
        <span>All</span>
        <span className="text-xs opacity-70">{totalCount}</span>
      </button>

      {/* Stage Chips */}
      {STAGE_ORDER.filter(stage => stage !== "archived").map((stageId) => {
        const stage = JOB_STAGES[stageId];
        const count = stageCounts[stageId] || 0;
        const Icon = stage.icon;

        return (
          <button
            key={stageId}
            type="button"
            onClick={() => onStageSelect(stageId)}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors border",
              selectedStage === stageId
                ? cn(stage.bgColor, stage.textColor, stage.borderColor)
                : "bg-background text-foreground border-input hover:bg-accent"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{stage.label}</span>
            <span className="text-xs opacity-70">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
