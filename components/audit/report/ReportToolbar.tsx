"use client";

import { useState } from "react";
import {
  LayoutList,
  Boxes,
  Palette,
  Mail,
  FileDown,
  Eye,
  Activity,
  Bell,
  BarChart3,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ReportToolbarProps {
  onPreview?: () => void;
  onExportPdf?: () => void;
  isPreviewMode?: boolean;
}

export function ReportToolbar({
  onPreview,
  onExportPdf,
  isPreviewMode = false,
}: ReportToolbarProps) {
  const [alertsCount] = useState(7);

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-border/80 bg-card flex-wrap">
      <div className="flex items-center gap-1 divide-x divide-border/60">
        <div className="flex items-center gap-0.5 pr-2">
          <ToolbarButton icon={LayoutList} label="Pages" />
          <ToolbarButton icon={Boxes} label="Elements" />
          <ToolbarButton icon={Palette} label="Theme" />
          <ToolbarButton icon={Mail} label="Email" />
        </div>
        <div className="flex items-center gap-0.5 pl-2">
          <ToolbarButton
            icon={FileDown}
            label="PDF"
            onClick={onExportPdf}
            highlight
          />
          <ToolbarButton
            icon={Eye}
            label="Preview"
            onClick={onPreview}
            active={isPreviewMode}
          />
        </div>
      </div>
      <div className="flex items-center gap-0.5">
        <ToolbarButton icon={Activity} label="Activity" />
        <ToolbarButton icon={Bell} label="Alerts" badge={alertsCount} />
        <ToolbarButton icon={BarChart3} label="Metrics" />
        <ToolbarButton icon={Download} label="Export" />
      </div>
    </div>
  );
}

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  active,
  highlight,
  badge,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick?: () => void;
  active?: boolean;
  highlight?: boolean;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
        "hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
        active && "bg-primary/15 text-primary",
        highlight && !active && "text-primary hover:bg-primary/10"
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="hidden sm:inline">{label}</span>
      {badge != null && badge > 0 && (
        <span className="min-w-[1.25rem] h-5 px-1.5 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-medium">
          {badge}
        </span>
      )}
    </button>
  );
}
