"use client";

import { cn } from "@/lib/utils";
import { JOB_STAGES, STAGE_ORDER, type JobStage } from "@/lib/job-stages";
import { type Job, formatCurrency, formatRelativeDate } from "@/lib/sample-data";
import {
  X,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  Building2,
  Calendar,
  FileText,
  ChevronRight,
  Clock,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface JobDetailProps {
  job: Job;
  onClose: () => void;
  onActionClick: () => void;
  isPreAuth?: boolean;
}

export function JobDetail({
  job,
  onClose,
  onActionClick,
  isPreAuth = true,
}: JobDetailProps) {
  const stage = JOB_STAGES[job.stage];
  const StageIcon = stage.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 animate-in fade-in-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Content */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-detail-title"
        className={cn(
          "fixed z-50 bg-background shadow-xl animate-in fade-in-0 slide-in-from-bottom-4",
          "w-full max-h-[90vh] overflow-hidden flex flex-col",
          // Mobile: full-screen from bottom
          "inset-x-0 bottom-0 top-auto rounded-t-xl",
          // Desktop: centered modal
          "sm:inset-auto sm:max-w-2xl sm:rounded-xl sm:max-h-[85vh]"
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 sm:p-6 border-b shrink-0">
          <div className="min-w-0 flex-1 pr-4">
            <div className="flex items-center gap-3 mb-2">
              <Badge
                className={cn(
                  stage.bgColor,
                  stage.textColor,
                  stage.borderColor
                )}
              >
                <StageIcon className="h-3 w-3 mr-1" />
                {stage.label}
              </Badge>
            </div>
            <h2
              id="job-detail-title"
              className="text-xl sm:text-2xl font-semibold text-foreground"
            >
              {job.businessName}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {job.businessType}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 hover:bg-accent transition-colors"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* Stage Progress */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              Job Progress
            </h3>
            <StageProgressBar currentStage={job.stage} />
          </div>

          {/* Key Details Grid */}
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            {/* Estimated Value */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
              <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-xs text-muted-foreground">Estimated Value</p>
                <p className="text-lg font-semibold text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(job.estimatedValue)}
                </p>
              </div>
            </div>

            {/* Last Updated */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="text-sm font-medium">
                  {formatRelativeDate(job.updatedAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              Contact Information
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm">{job.contactName}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                <a
                  href={`mailto:${job.contactEmail}`}
                  className="text-sm text-primary hover:underline"
                >
                  {job.contactEmail}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                <a
                  href={`tel:${job.contactPhone}`}
                  className="text-sm text-primary hover:underline"
                >
                  {job.contactPhone}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                <span className="text-sm">{job.address}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              Notes
            </h3>
            <div className="p-3 rounded-lg bg-muted/50 border">
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {job.notes}
              </p>
            </div>
          </div>

          {/* Preview Mode Notice */}
          {isPreAuth && (
            <div className="rounded-lg border border-dashed border-primary/50 bg-primary/5 p-4">
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    This is sample data
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Sign up to create real jobs, run audits, generate reports,
                    and manage your energy audit workflow.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t p-4 sm:p-6 shrink-0 bg-background">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" onClick={onClose} className="sm:flex-1">
              Close
            </Button>
            <Button onClick={onActionClick} className="sm:flex-1">
              {isPreAuth ? (
                <>
                  Start Tracking Jobs
                  <ChevronRight className="h-4 w-4 ml-1" />
                </>
              ) : (
                <>
                  Edit Job
                  <ChevronRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StageProgressBar({ currentStage }: { currentStage: JobStage }) {
  const activeStages = STAGE_ORDER.filter((s): s is Exclude<JobStage, "archived"> => s !== "archived");
  const currentIndex = currentStage === "archived" ? -1 : activeStages.indexOf(currentStage);

  return (
    <div className="relative">
      {/* Progress Line */}
      <div className="absolute top-4 left-0 right-0 h-0.5 bg-muted">
        <div
          className="h-full bg-primary transition-all"
          style={{
            width: `${(currentIndex / (activeStages.length - 1)) * 100}%`,
          }}
        />
      </div>

      {/* Stage Dots */}
      <div className="relative flex justify-between">
        {activeStages.map((stageId, index) => {
          const stageConfig = JOB_STAGES[stageId];
          const Icon = stageConfig.icon;
          const isPast = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div
              key={stageId}
              className="flex flex-col items-center"
              title={stageConfig.label}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors",
                  isPast
                    ? "bg-primary border-primary text-primary-foreground"
                    : isCurrent
                    ? cn(stageConfig.bgColor, stageConfig.borderColor)
                    : "bg-background border-muted"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4",
                    isPast
                      ? "text-primary-foreground"
                      : isCurrent
                      ? stageConfig.textColor
                      : "text-muted-foreground"
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-xs mt-2 text-center hidden sm:block max-w-[60px] truncate",
                  isCurrent
                    ? "font-medium text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {stageConfig.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
