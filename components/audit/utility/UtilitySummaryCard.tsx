"use client";

import { useMemo } from "react";
import { useAudit } from "@/lib/audit-context";
import { cn } from "@/lib/utils";
import { calculateEUI, getDataCompletenessMessage, getBenchmark, getEUIPerformanceRating } from "@/lib/eui-calculator";
import {
  getTotalEnvelopeSavingsFromAudit,
  getPredictedEUI,
} from "@/lib/building-envelope-calculator";
import { Zap, Flame, Droplet, TrendingUp, AlertCircle, CheckCircle2, Leaf } from "lucide-react";

export function UtilitySummaryCard() {
  const { auditData } = useAudit();
  const sqft = auditData.buildingMetadata.dimensions.totalGrossSqFt;
  const occupancyType = auditData.buildingMetadata.propertyDetails.occupancyType;

  const euiResult = useMemo(() => {
    return calculateEUI(auditData.utilityBaseline, sqft);
  }, [auditData.utilityBaseline, sqft]);

  const benchmark = useMemo(() => {
    return getBenchmark(occupancyType);
  }, [occupancyType]);

  const performanceRating = useMemo(() => {
    return getEUIPerformanceRating(euiResult.siteEUI, occupancyType);
  }, [euiResult.siteEUI, occupancyType]);

  const envelopeSavedKBTU = useMemo(
    () => getTotalEnvelopeSavingsFromAudit(auditData.buildingEnvelope),
    [auditData.buildingEnvelope]
  );

  const predictedEUI = useMemo(() => {
    const baseline = euiResult.totalSiteKBTU ?? 0;
    return getPredictedEUI(baseline, envelopeSavedKBTU, sqft);
  }, [euiResult.totalSiteKBTU, envelopeSavedKBTU, sqft]);

  const completenessMessage = getDataCompletenessMessage(euiResult);

  // Show basic summary if no data
  if (euiResult.electricMonthsWithData === 0) {
    return (
      <div className="p-4 rounded-lg bg-muted/50 border">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-muted rounded-lg">
            <Zap className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <span className="text-sm font-medium text-foreground">
              Enter Utility Data to Calculate EUI
            </span>
            <p className="text-xs text-muted-foreground mt-0.5">
              Add at least 12 months of electricity data and enter building square footage to see the Energy Use Intensity.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const getPerformanceColor = () => {
    switch (performanceRating) {
      case "good":
        return "text-green-600";
      case "average":
        return "text-yellow-600";
      case "poor":
        return "text-red-600";
      default:
        return "text-primary";
    }
  };

  const getPerformanceIcon = () => {
    switch (performanceRating) {
      case "good":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "average":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case "poor":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 rounded-lg bg-card border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Utility Summary</h3>
        <span className="text-xs text-muted-foreground">{completenessMessage}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Site EUI */}
        <div className={cn(
          "p-3 rounded-lg",
          euiResult.siteEUI !== null ? "bg-primary/10 border border-primary/20" : "bg-muted/50"
        )}>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">Site EUI</span>
          </div>
          {euiResult.siteEUI !== null ? (
            <div className="flex items-baseline gap-1">
              <span className={cn("text-2xl font-bold", getPerformanceColor())}>
                {euiResult.siteEUI}
              </span>
              <span className="text-xs text-muted-foreground">kBTU/ft²/yr</span>
              {getPerformanceIcon()}
            </div>
          ) : (
            <span className="text-sm text-muted-foreground">
              Need 12 months + sqft
            </span>
          )}
          {benchmark && euiResult.siteEUI !== null && (
            <p className="text-xs text-muted-foreground mt-1">
              Benchmark: {benchmark.percentile25}-{benchmark.percentile75} ({benchmark.occupancyType})
            </p>
          )}
        </div>

        {/* Electric Usage */}
        <div className="p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="h-4 w-4 text-yellow-500" />
            <span className="text-xs font-medium text-muted-foreground">Electric</span>
          </div>
          {euiResult.annualElectricKWh !== null ? (
            <>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-semibold text-foreground">
                  {euiResult.annualElectricKWh.toLocaleString()}
                </span>
                <span className="text-xs text-muted-foreground">kWh/yr</span>
              </div>
              {euiResult.annualElectricCost !== null && (
                <p className="text-xs text-muted-foreground">
                  ${euiResult.annualElectricCost.toLocaleString()}/yr
                  {euiResult.avgElectricCostPerKWh && (
                    <span className="ml-1">
                      (${euiResult.avgElectricCostPerKWh}/kWh)
                    </span>
                  )}
                </p>
              )}
              {euiResult.electricEUI !== null && (
                <p className="text-xs text-primary mt-1">
                  {euiResult.electricEUI} kBTU/ft²/yr
                </p>
              )}
            </>
          ) : (
            <span className="text-sm text-muted-foreground">No data</span>
          )}
        </div>

        {/* Fuel Usage */}
        <div className="p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2 mb-1">
            <Flame className="h-4 w-4 text-orange-500" />
            <span className="text-xs font-medium text-muted-foreground">Fuel</span>
          </div>
          {euiResult.annualFuelKBTU !== null && euiResult.annualFuelKBTU > 0 ? (
            <>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-semibold text-foreground">
                  {euiResult.annualFuelKBTU.toLocaleString()}
                </span>
                <span className="text-xs text-muted-foreground">kBTU/yr</span>
              </div>
              {euiResult.annualFuelCost !== null && (
                <p className="text-xs text-muted-foreground">
                  ${euiResult.annualFuelCost.toLocaleString()}/yr
                </p>
              )}
              {euiResult.fuelEUI !== null && (
                <p className="text-xs text-primary mt-1">
                  {euiResult.fuelEUI} kBTU/ft²/yr
                </p>
              )}
            </>
          ) : (
            <span className="text-sm text-muted-foreground">
              {auditData.utilityBaseline.primaryFuelType === "electric"
                ? "All-electric"
                : "No data"}
            </span>
          )}
        </div>

        {/* Total Cost */}
        <div className="p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2 mb-1">
            <Droplet className="h-4 w-4 text-blue-500" />
            <span className="text-xs font-medium text-muted-foreground">Total Utility Cost</span>
          </div>
          {euiResult.totalUtilityCost !== null && euiResult.totalUtilityCost > 0 ? (
            <>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-semibold text-foreground">
                  ${euiResult.totalUtilityCost.toLocaleString()}
                </span>
                <span className="text-xs text-muted-foreground">/yr</span>
              </div>
              {euiResult.costPerSqFt !== null && (
                <p className="text-xs text-muted-foreground">
                  ${euiResult.costPerSqFt}/ft²/yr
                </p>
              )}
              {euiResult.annualWaterCost !== null && euiResult.annualWaterCost > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  (incl. ${euiResult.annualWaterCost.toLocaleString()} water)
                </p>
              )}
            </>
          ) : (
            <span className="text-sm text-muted-foreground">No cost data</span>
          )}
        </div>
      </div>

      {/* Envelope savings → New Predicted EUI */}
      {(envelopeSavedKBTU > 0 || (euiResult.totalSiteKBTU != null && euiResult.totalSiteKBTU > 0)) && (
        <div className="mt-4 pt-3 border-t space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Leaf className="h-4 w-4 text-emerald-600" />
            Building Envelope Impact
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <span className="text-xs text-muted-foreground block">Annual Baseline kBTU</span>
              <span className="font-semibold text-foreground">
                {(euiResult.totalSiteKBTU ?? 0).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-xs text-muted-foreground block">Saved kBTU (envelope)</span>
              <span className="font-semibold text-emerald-600">
                {envelopeSavedKBTU.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-xs text-muted-foreground block">New Predicted EUI</span>
              {predictedEUI.newPredictedEUI !== null ? (
                <span className="font-semibold text-foreground">
                  {predictedEUI.newPredictedEUI} kBTU/ft²/yr
                </span>
              ) : (
                <span className="text-muted-foreground">Need sqft</span>
              )}
            </div>
          </div>
          {predictedEUI.newPredictedKBTU >= 0 && predictedEUI.newPredictedEUI != null && (
            <p className="text-xs text-muted-foreground">
              New predicted usage: {predictedEUI.newPredictedKBTU.toLocaleString()} kBTU/yr
              {envelopeSavedKBTU > 0 && (
                <span className="ml-1">
                  (baseline minus insulation + air sealing savings)
                </span>
              )}
            </p>
          )}
        </div>
      )}

      {/* Source EUI note */}
      {euiResult.sourceEUI !== null && (
        <div className="mt-4 pt-3 border-t">
          <p className="text-xs text-muted-foreground">
            <strong>Source EUI:</strong> {euiResult.sourceEUI} kBTU/ft²/yr
            <span className="ml-2">
              (includes grid efficiency factor of 2.80 for electricity)
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
