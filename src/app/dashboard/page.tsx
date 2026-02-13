"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { type Job, SAMPLE_JOBS, getJobCountByStage } from "@/lib/sample-data";
import { type JobStage } from "@/lib/job-stages";
import { StageSidebar, MobileStageFilter } from "@/components/jobs/StageSidebar";
import { JobList } from "@/components/jobs/JobList";
import { JobDetail } from "@/components/jobs/JobDetail";
import { NewJobForm, type JobFormData } from "@/components/jobs/NewJobForm";
import { SignupModal } from "@/components/auth/SignupModal";
import { HelperPanel, MobileHelperBanner } from "@/components/onboarding/HelperPanel";

export default function JobsDashboard() {
  const { isSignedIn } = useAuth();
  const router = useRouter();

  // State management
  const [selectedStage, setSelectedStage] = useState<JobStage | "all">("all");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showNewJobForm, setShowNewJobForm] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [signupContext] = useState(
    "Create your account to start tracking jobs"
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // For authenticated users, we'd fetch real jobs
  // For now, show sample data for pre-auth, empty state for post-auth
  const [userJobs, setUserJobs] = useState<Job[]>([]);

  // Determine which jobs to show
  const jobs = isSignedIn ? userJobs : SAMPLE_JOBS;

  // Calculate stage counts
  const stageCounts = useMemo(() => {
    if (isSignedIn) {
      const counts: Record<string, number> = {};
      for (const job of userJobs) {
        counts[job.stage] = (counts[job.stage] || 0) + 1;
      }
      return counts as Record<JobStage, number>;
    }
    return getJobCountByStage();
  }, [isSignedIn, userJobs]);

  const totalCount = jobs.length;

  // Handler for clicking "New Job" button
  // Auth bypass: Allow job creation without sign-in for testing
  const handleNewJobClick = () => {
    setShowNewJobForm(true);
  };

  // Handler for clicking a job card
  const handleJobClick = (job: Job) => {
    // Navigate to audit screen for this job
    router.push(`/audit/${job.id}`);
  };

  // Handler for action button in job detail
  // Auth bypass: Allow job detail action without sign-in for testing
  const handleJobDetailAction = () => {
    setSelectedJob(null);
    setShowNewJobForm(true);
  };

  // Handler for new job form submission
  const handleNewJobSubmit = (data: JobFormData) => {
    // Create new job from form data
    const newJob: Job = {
      id: `job_${Date.now()}`,
      businessName: data.businessName,
      businessType: data.businessType || "Other",
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      address: data.address,
      estimatedValue: parseFloat(data.estimatedValue) || 0,
      notes: data.notes,
      stage: "lead",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setUserJobs((prev) => [newJob, ...prev]);
    setShowNewJobForm(false);
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <StageSidebar
          selectedStage={selectedStage}
          onStageSelect={setSelectedStage}
          stageCounts={stageCounts}
          totalCount={totalCount}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Stage Filter */}
        <div className="md:hidden px-4 pt-4">
          <MobileStageFilter
            selectedStage={selectedStage}
            onStageSelect={setSelectedStage}
            stageCounts={stageCounts}
            totalCount={totalCount}
          />
        </div>

        {/* Job List */}
        <div className="flex-1 overflow-hidden">
          <JobList
            jobs={jobs}
            selectedStage={selectedStage}
            onJobClick={handleJobClick}
            onNewJobClick={handleNewJobClick}
          />
        </div>

        {/* Pre-auth Helper Panel (Desktop - inside sidebar would be ideal, but for simplicity, show at bottom) */}
        {!isSignedIn && (
          <div className="hidden md:block border-t">
            <HelperPanel onCreateJobClick={handleNewJobClick} />
          </div>
        )}

        {/* Mobile Helper Banner */}
        {!isSignedIn && (
          <div className="md:hidden">
            <MobileHelperBanner onCreateJobClick={handleNewJobClick} />
          </div>
        )}
      </div>

      {/* Job Detail Modal */}
      {selectedJob && (
        <JobDetail
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onActionClick={handleJobDetailAction}
          isPreAuth={!isSignedIn}
        />
      )}

      {/* Signup Modal (Pre-auth) */}
      <SignupModal
        isOpen={showSignupModal}
        onClose={() => setShowSignupModal(false)}
        contextMessage={signupContext}
      />

      {/* New Job Form - Auth bypass: show for all users */}
      <NewJobForm
        isOpen={showNewJobForm}
        onClose={() => setShowNewJobForm(false)}
        onSubmit={handleNewJobSubmit}
      />
    </div>
  );
}
