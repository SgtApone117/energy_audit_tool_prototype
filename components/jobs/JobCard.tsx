"use client";

import { cn } from "@/lib/utils";
import { JOB_STAGES } from "@/lib/job-stages";
import { type Job, formatCurrency, formatRelativeDate } from "@/lib/sample-data";
import { MapPin, Phone, Mail, DollarSign, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface JobCardProps {
  job: Job;
  onClick?: () => void;
}

export function JobCard({ job, onClick }: JobCardProps) {
  const stage = JOB_STAGES[job.stage];
  const StageIcon = stage.icon;

  return (
    <article
      onClick={onClick}
      className={cn(
        "group relative rounded-lg border bg-card p-4 transition-all",
        "hover:shadow-md hover:border-primary/20 cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* Header: Business Name and Stage Badge */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
            {job.businessName}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            {job.businessType}
          </p>
        </div>
        <Badge
          className={cn(
            "shrink-0",
            stage.bgColor,
            stage.textColor,
            stage.borderColor
          )}
        >
          <StageIcon className="h-3 w-3 mr-1" />
          {stage.label}
        </Badge>
      </div>

      {/* Contact Info */}
      <div className="space-y-1.5 mb-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{job.contactName}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{job.address}</span>
        </div>
      </div>

      {/* Footer: Value and Date */}
      <div className="flex items-center justify-between pt-3 border-t">
        <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>{formatCurrency(job.estimatedValue)}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          <span>{formatRelativeDate(job.updatedAt)}</span>
        </div>
      </div>
    </article>
  );
}

// Compact variant for dense lists
export function JobCardCompact({ job, onClick }: JobCardProps) {
  const stage = JOB_STAGES[job.stage];
  const StageIcon = stage.icon;

  return (
    <article
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 rounded-lg border bg-card px-4 py-3 transition-all",
        "hover:shadow-sm hover:border-primary/20 cursor-pointer"
      )}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* Stage Icon */}
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full shrink-0",
          stage.bgColor
        )}
      >
        <StageIcon className={cn("h-5 w-5", stage.textColor)} />
      </div>

      {/* Main Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-foreground truncate">
            {job.businessName}
          </h3>
          <Badge
            variant="outline"
            className={cn("shrink-0 text-xs", stage.textColor, stage.borderColor)}
          >
            {stage.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground truncate">
          {job.contactName} • {job.businessType}
        </p>
      </div>

      {/* Value */}
      <div className="text-right shrink-0 hidden sm:block">
        <p className="font-medium text-foreground">
          {formatCurrency(job.estimatedValue)}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatRelativeDate(job.updatedAt)}
        </p>
      </div>
    </article>
  );
}
