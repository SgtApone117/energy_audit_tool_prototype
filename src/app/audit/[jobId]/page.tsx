"use client";

import { use } from "react";
import { AuditProvider, useAudit } from "@/lib/audit-context";
import { AuditSidebar } from "@/components/audit/AuditSidebar";
import { FieldHelpPanel } from "@/components/audit/FieldHelpPanel";
import { AuditTabNavigation } from "@/components/audit/AuditTabNavigation";
import { InputTab } from "@/components/audit/tabs/InputTab";
import { RecommendationsTab } from "@/components/audit/tabs/RecommendationsTab";
import { RefineTab } from "@/components/audit/tabs/RefineTab";
import { ReportTab } from "@/components/audit/tabs/ReportTab";
import { RefineSidebar } from "@/components/audit/refine/RefineSidebar";
import { AuditFormContent } from "./AuditFormContent";
import { AuditHeader } from "./AuditHeader";
import { SAMPLE_JOBS, DEMO_AUDIT_DATA } from "@/lib/sample-data";

interface AuditPageProps {
  params: Promise<{ jobId: string }>;
}

export default function AuditPage({ params }: AuditPageProps) {
  const { jobId } = use(params);

  // Find the job from sample data
  const job = SAMPLE_JOBS.find((j) => j.id === jobId);

  if (!job) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-foreground mb-2">
            Job Not Found
          </h1>
          <p className="text-muted-foreground">
            The job you&apos;re looking for doesn&apos;t exist.
          </p>
        </div>
      </div>
    );
  }

  // Use pre-filled demo data for job_1
  const initialData = jobId === "job_1" ? DEMO_AUDIT_DATA : undefined;

  return (
    <AuditProvider jobId={jobId} initialData={initialData}>
      <AuditPageContent job={job} />
    </AuditProvider>
  );
}

interface AuditPageContentProps {
  job: (typeof SAMPLE_JOBS)[number];
}

function AuditPageContent({ job }: AuditPageContentProps) {
  const { activeTab } = useAudit();

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <AuditHeader job={job} />
      <AuditTabNavigation />
      <div className="flex-1 flex min-h-0">
        {activeTab === "input" && (
          <>
            {/* Left Sidebar - Section Navigation */}
            <aside className="w-64 border-r bg-card flex-shrink-0 hidden lg:flex flex-col">
              <InputTab>
                <AuditSidebar />
              </InputTab>
            </aside>

            {/* Center - Form Content */}
            <main className="flex-1 min-w-0 overflow-y-auto">
              <div className="max-w-4xl mx-auto p-6">
                <AuditFormContent />
              </div>
            </main>

            {/* Right Sidebar - Field Help */}
            <aside className="w-80 border-l bg-card flex-shrink-0 hidden xl:flex flex-col">
              <FieldHelpPanel />
            </aside>
          </>
        )}

        {activeTab === "recommendations" && (
          <main className="flex-1 min-w-0 overflow-y-auto">
            <RecommendationsTab />
          </main>
        )}

        {activeTab === "refine" && (
          <>
            {/* Left Sidebar - Refine Navigation */}
            <aside className="w-64 border-r bg-card flex-shrink-0 hidden lg:flex flex-col">
              <RefineSidebar />
            </aside>

            {/* Center - Refine Content */}
            <main className="flex-1 min-w-0 overflow-y-auto">
              <RefineTab />
            </main>

            {/* Right Sidebar - Can be used for measure details later */}
            <aside className="w-80 border-l bg-card flex-shrink-0 hidden xl:flex flex-col">
              <div className="p-4 text-center text-sm text-muted-foreground">
                Select a measure to see details
              </div>
            </aside>
          </>
        )}

        {activeTab === "report" && (
          <div className="flex-1 flex min-w-0 min-h-0">
            <ReportTab job={job} />
          </div>
        )}
      </div>
    </div>
  );
}
