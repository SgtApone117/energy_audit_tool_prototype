"use client";

import { useState, useEffect } from "react";
import { X, Lightbulb, ArrowRight, Play, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const HELPER_DISMISSED_KEY = "energyaudit_helper_dismissed";

interface HelperPanelProps {
  onCreateJobClick: () => void;
}

export function HelperPanel({ onCreateJobClick }: HelperPanelProps) {
  const [isDismissed, setIsDismissed] = useState(true); // Start hidden, then check localStorage
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    const dismissed = localStorage.getItem(HELPER_DISMISSED_KEY);
    setIsDismissed(dismissed === "true");
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem(HELPER_DISMISSED_KEY, "true");
  };

  if (isDismissed) return null;

  return (
    <div
      className={cn(
        "border rounded-lg bg-card shadow-sm overflow-hidden transition-all",
        "m-4"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-primary/5 border-b">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Welcome to EnergyAudit</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="rounded p-1 hover:bg-accent transition-colors text-xs text-muted-foreground"
          >
            {isExpanded ? "Collapse" : "Expand"}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="rounded p-1 hover:bg-accent transition-colors"
            title="Dismiss"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="p-4">
          <p className="text-sm text-muted-foreground mb-4">
            This is a preview with sample data. Explore the job workflow, click
            on any job to see details, and when you&apos;re ready:
          </p>

          <Button onClick={onCreateJobClick} className="w-full mb-4">
            Create Your First Real Job
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>

          {/* Quick Actions */}
          <div className="space-y-2">
            <a
              href="#"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Play className="h-4 w-4" />
              Watch 2-minute tour
            </a>
            <a
              href="#"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Talk to our team
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

// Floating helper for mobile - shows at bottom of screen
export function MobileHelperBanner({ onCreateJobClick }: HelperPanelProps) {
  const [isDismissed, setIsDismissed] = useState(true);

  useEffect(() => {
    const dismissed = localStorage.getItem(HELPER_DISMISSED_KEY);
    setIsDismissed(dismissed === "true");
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem(HELPER_DISMISSED_KEY, "true");
  };

  if (isDismissed) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 p-4 bg-gradient-to-t from-background via-background to-transparent pt-12 pointer-events-none">
      <div className="bg-card border rounded-lg shadow-lg p-4 pointer-events-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <p className="text-sm font-medium mb-1">
              This is a preview with sample data
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Ready to start tracking real jobs?
            </p>
            <Button size="sm" onClick={onCreateJobClick} className="w-full">
              Create Your First Job
              <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="rounded p-1 hover:bg-accent transition-colors shrink-0"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
}
