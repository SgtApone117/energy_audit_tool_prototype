"use client";

import { useState, useMemo, useCallback } from "react";
import { Search, Plus, ArrowUpDown, LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";
import { type Job } from "@/lib/sample-data";
import { type JobStage } from "@/lib/job-stages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JobCard, JobCardCompact } from "./JobCard";

type SortField = "updatedAt" | "businessName" | "estimatedValue";
type SortDirection = "asc" | "desc";
type ViewMode = "grid" | "list";

interface JobListProps {
  jobs: Job[];
  selectedStage: JobStage | "all";
  onJobClick: (job: Job) => void;
  onNewJobClick: () => void;
}

export function JobList({
  jobs,
  selectedStage,
  onJobClick,
  onNewJobClick,
}: JobListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("updatedAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // Filter and sort jobs
  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    // Filter by stage
    if (selectedStage !== "all") {
      result = result.filter((job) => job.stage === selectedStage);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (job) =>
          job.businessName.toLowerCase().includes(query) ||
          job.contactName.toLowerCase().includes(query) ||
          job.address.toLowerCase().includes(query) ||
          job.businessType.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "businessName":
          comparison = a.businessName.localeCompare(b.businessName);
          break;
        case "estimatedValue":
          comparison = a.estimatedValue - b.estimatedValue;
          break;
        case "updatedAt":
        default:
          comparison = a.updatedAt.getTime() - b.updatedAt.getTime();
          break;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [jobs, selectedStage, searchQuery, sortField, sortDirection]);

  const handleSort = useCallback((field: SortField) => {
    setSortField((prevField) => {
      if (prevField === field) {
        setSortDirection((prevDir) => (prevDir === "asc" ? "desc" : "asc"));
      } else {
        setSortDirection("desc");
      }
      return field;
    });
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 border-b bg-background">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search jobs, clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 w-full"
          />
        </div>

        {/* Sort and View Controls */}
        <div className="flex items-center gap-2">
          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortField}
              onChange={(e) => handleSort(e.target.value as SortField)}
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 appearance-none pr-8"
            >
              <option value="updatedAt">Last Updated</option>
              <option value="businessName">Client Name</option>
              <option value="estimatedValue">Value</option>
            </select>
            <ArrowUpDown className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          </div>

          {/* Sort Direction Toggle */}
          <Button
            variant="outline"
            size="icon"
            onClick={() =>
              setSortDirection((d) => (d === "asc" ? "desc" : "asc"))
            }
            title={sortDirection === "asc" ? "Ascending" : "Descending"}
          >
            <ArrowUpDown
              className={cn(
                "h-4 w-4 transition-transform",
                sortDirection === "asc" && "rotate-180"
              )}
            />
          </Button>

          {/* View Mode Toggle - Hidden on mobile */}
          <div className="hidden sm:flex items-center border rounded-md">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("grid")}
              className="rounded-r-none"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("list")}
              className="rounded-l-none"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          {/* New Job Button */}
          <Button onClick={onNewJobClick} className="shrink-0">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">New Job</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
      </div>

      {/* Job List Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredJobs.length === 0 ? (
          <EmptyState
            hasSearch={!!searchQuery.trim()}
            onNewJobClick={onNewJobClick}
          />
        ) : viewMode === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onClick={() => onJobClick(job)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredJobs.map((job) => (
              <JobCardCompact
                key={job.id}
                job={job}
                onClick={() => onJobClick(job)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="px-4 py-2 border-t bg-muted/30 text-sm text-muted-foreground">
        {filteredJobs.length} job{filteredJobs.length !== 1 ? "s" : ""} found
        {searchQuery && ` for "${searchQuery}"`}
      </div>
    </div>
  );
}

function EmptyState({
  hasSearch,
  onNewJobClick,
}: {
  hasSearch: boolean;
  onNewJobClick: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="rounded-full bg-muted p-4 mb-4">
        <Search className="h-8 w-8 text-muted-foreground" />
      </div>
      {hasSearch ? (
        <>
          <h3 className="text-lg font-semibold mb-1">No jobs found</h3>
          <p className="text-muted-foreground mb-4">
            Try adjusting your search or filters
          </p>
        </>
      ) : (
        <>
          <h3 className="text-lg font-semibold mb-1">No jobs yet</h3>
          <p className="text-muted-foreground mb-4">
            Create your first job to get started
          </p>
          <Button onClick={onNewJobClick}>
            <Plus className="h-4 w-4 mr-2" />
            Create First Job
          </Button>
        </>
      )}
    </div>
  );
}
