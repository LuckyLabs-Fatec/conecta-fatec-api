import { ProjectFile } from "@/domain/models/ProjectFile";
import { ProjectOutcome, ProjectStatus } from "@/domain/models/Status";

export interface Project {
  id: string;
  title: string;
  description: string;
  deadline?: Date;
  status: ProjectStatus;
  attachments?: string;
  active: boolean;
  courseId: string;
  proposalId: string;
  selectedFeedbackId?: string;
  completionSummary?: string;
  technicalDetails?: string;
  outcome?: ProjectOutcome;
  publishToCommunity: boolean;
  completedAt?: Date;
  /** Filled on list queries. */
  courseName?: string;
  /** Active students assigned to the project; filled on list queries. */
  students?: ProjectMember[];
}

export interface ProjectMember {
  userId: string;
  name?: string;
  email: string;
  groupName?: string;
}

/** Completed project exposed in the public community showcase. */
export interface ShowcaseProject {
  id: string;
  title: string;
  description: string;
  completionSummary: string;
  technicalDetails: string;
  outcome: ProjectOutcome;
  completedAt: Date;
  courseName: string;
  files: ProjectFile[];
}
