"use client";

import { useState } from "react";
import Link from "next/link";
import { useAudit } from "@/lib/audit-context";
import { type Job } from "@/lib/sample-data";
import { JOB_STAGES } from "@/lib/job-stages";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Save,
  Download,
  AlertCircle,
  Pencil,
} from "lucide-react";

interface AuditHeaderProps {
  job: Job;
}

export function AuditHeader({ job }: AuditHeaderProps) {
  const { isDirty, sectionCompletion, auditData, updateField } = useAudit();
  const [zipDialogOpen, setZipDialogOpen] = useState(false);
  const [zipCode, setZipCode] = useState("");

  const stage = JOB_STAGES[job.stage];
  const StageIcon = stage.icon;

  const overallCompletion = Math.round(
    Object.values(sectionCompletion).reduce((sum, val) => sum + val, 0) /
      Object.values(sectionCompletion).length
  );

  // Extract zip code from address (simple pattern match at end of address)
  const extractZipCode = (address: string): string => {
    const match = address.match(/\b(\d{5}(?:-\d{4})?)\s*$/);
    return match ? match[1] : "";
  };

  const handleOpenZipDialog = () => {
    const currentAddress = auditData.buildingMetadata.propertyDetails.address || job.address;
    setZipCode(extractZipCode(currentAddress));
    setZipDialogOpen(true);
  };

  const handleSaveZipCode = () => {
    const currentAddress = auditData.buildingMetadata.propertyDetails.address || job.address;
    // Remove existing zip code and add new one
    const addressWithoutZip = currentAddress.replace(/\b\d{5}(?:-\d{4})?\s*$/, "").trim();
    const newAddress = zipCode ? `${addressWithoutZip} ${zipCode}` : addressWithoutZip;
    updateField("buildingMetadata.propertyDetails.address", newAddress);
    setZipDialogOpen(false);
  };

  return (
    <header className="border-b bg-card">
      <div className="flex items-center justify-between px-4 py-3 gap-4">
        {/* Left: Back + Job Info */}
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/"
            className={cn(
              "flex items-center gap-1.5 text-sm text-muted-foreground",
              "hover:text-foreground transition-colors"
            )}
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Jobs</span>
          </Link>

          <div className="h-6 w-px bg-border hidden sm:block" />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-foreground truncate">
                {job.businessName}
              </h1>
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
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
              <button
                onClick={handleOpenZipDialog}
                className="flex items-center gap-1 truncate hover:text-foreground transition-colors group"
                title="Click to edit zip code"
              >
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {auditData.buildingMetadata.propertyDetails.address || job.address}
                </span>
                <Pencil className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Status + Actions */}
        <div className="flex items-center gap-3">
          {/* Completion Badge */}
          <div
            className={cn(
              "hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium",
              overallCompletion >= 100
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                : overallCompletion > 50
                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                : "bg-muted text-muted-foreground"
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            {overallCompletion}% Complete
          </div>

          {/* Unsaved Changes Indicator */}
          {isDirty && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 text-xs font-medium">
              <AlertCircle className="h-3.5 w-3.5" />
              Unsaved
            </div>
          )}

          {/* Save Button */}
          <button
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium",
              "bg-primary text-primary-foreground hover:bg-primary/90 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            disabled={!isDirty}
          >
            <Save className="h-4 w-4" />
            <span className="hidden sm:inline">Save</span>
          </button>

          {/* Export Button */}
          <button
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium",
              "border border-input bg-background hover:bg-accent transition-colors"
            )}
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Zip Code Edit Dialog */}
      <Dialog open={zipDialogOpen} onOpenChange={setZipDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Zip Code</DialogTitle>
            <DialogDescription>
              Update the zip code for this property address. This affects climate zone calculations and utility rate lookups.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label htmlFor="zipCode" className="text-sm font-medium text-foreground">
              Zip Code
            </label>
            <input
              id="zipCode"
              type="text"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value.replace(/[^\d-]/g, "").slice(0, 10))}
              placeholder="Enter zip code (e.g., 12345 or 12345-6789)"
              className="mt-1.5 w-full px-3 py-2 text-sm rounded-md border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              maxLength={10}
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Current address: {auditData.buildingMetadata.propertyDetails.address || job.address}
            </p>
          </div>
          <DialogFooter>
            <button
              onClick={() => setZipDialogOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-md border border-input bg-background hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveZipCode}
              className="px-4 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Save
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
