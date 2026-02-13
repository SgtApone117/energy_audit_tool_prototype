import {
  UserPlus,
  Calendar,
  ClipboardCheck,
  Send,
  ThumbsUp,
  Wrench,
  CheckCircle2,
  Archive,
  type LucideIcon,
} from "lucide-react";

export type JobStage =
  | "lead"
  | "scheduled"
  | "completed"
  | "bid_proposed"
  | "bid_approved"
  | "in_progress"
  | "closed"
  | "archived";

export interface StageConfig {
  id: JobStage;
  label: string;
  description: string;
  color: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  icon: LucideIcon;
}

export const JOB_STAGES: Record<JobStage, StageConfig> = {
  lead: {
    id: "lead",
    label: "Lead",
    description: "Initial inquiry or prospecting contact",
    color: "blue",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
    textColor: "text-blue-700 dark:text-blue-300",
    borderColor: "border-blue-300 dark:border-blue-700",
    icon: UserPlus,
  },
  scheduled: {
    id: "scheduled",
    label: "Audit Scheduled",
    description: "Appointment confirmed, pending audit",
    color: "yellow",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    textColor: "text-yellow-700 dark:text-yellow-300",
    borderColor: "border-yellow-300 dark:border-yellow-700",
    icon: Calendar,
  },
  completed: {
    id: "completed",
    label: "Audit Complete",
    description: "On-site work done, data collected",
    color: "emerald",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    textColor: "text-emerald-700 dark:text-emerald-300",
    borderColor: "border-emerald-300 dark:border-emerald-700",
    icon: ClipboardCheck,
  },
  bid_proposed: {
    id: "bid_proposed",
    label: "Bid Proposed",
    description: "Retrofit proposal sent to client",
    color: "purple",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
    textColor: "text-purple-700 dark:text-purple-300",
    borderColor: "border-purple-300 dark:border-purple-700",
    icon: Send,
  },
  bid_approved: {
    id: "bid_approved",
    label: "Bid Approved",
    description: "Client accepted the proposal",
    color: "teal",
    bgColor: "bg-teal-100 dark:bg-teal-900/30",
    textColor: "text-teal-700 dark:text-teal-300",
    borderColor: "border-teal-300 dark:border-teal-700",
    icon: ThumbsUp,
  },
  in_progress: {
    id: "in_progress",
    label: "Retrofit In Progress",
    description: "Installation/upgrades underway",
    color: "orange",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
    textColor: "text-orange-700 dark:text-orange-300",
    borderColor: "border-orange-300 dark:border-orange-700",
    icon: Wrench,
  },
  closed: {
    id: "closed",
    label: "Complete",
    description: "Job finished successfully",
    color: "green",
    bgColor: "bg-green-100 dark:bg-green-900/30",
    textColor: "text-green-700 dark:text-green-300",
    borderColor: "border-green-300 dark:border-green-700",
    icon: CheckCircle2,
  },
  archived: {
    id: "archived",
    label: "Archived",
    description: "Historical record",
    color: "gray",
    bgColor: "bg-gray-100 dark:bg-gray-800/50",
    textColor: "text-gray-600 dark:text-gray-400",
    borderColor: "border-gray-300 dark:border-gray-600",
    icon: Archive,
  },
};

export const STAGE_ORDER: JobStage[] = [
  "lead",
  "scheduled",
  "completed",
  "bid_proposed",
  "bid_approved",
  "in_progress",
  "closed",
  "archived",
];

export function getStageConfig(stage: JobStage): StageConfig {
  return JOB_STAGES[stage];
}

export function getNextStage(currentStage: JobStage): JobStage | null {
  const currentIndex = STAGE_ORDER.indexOf(currentStage);
  if (currentIndex === -1 || currentIndex === STAGE_ORDER.length - 1) {
    return null;
  }
  return STAGE_ORDER[currentIndex + 1];
}
