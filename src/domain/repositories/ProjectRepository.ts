import { Project, ShowcaseProject } from "@/domain/models/Project";
import { ProjectFileContent, ProjectFileUpload } from "@/domain/models/ProjectFile";
import { ProjectOutcome, ProjectStatus } from "@/domain/models/Status";
import { ListParams, Paginated } from "@/domain/repositories/Pagination";

export type CreateProjectParams = {
  title: string;
  description: string;
  deadline?: Date;
  status: ProjectStatus;
  attachments?: string;
  courseId: string;
  proposalId: string;
  selectedFeedbackId?: string;
};

export type UpdateProjectParams = {
  title?: string;
  description?: string;
  deadline?: Date;
  status?: ProjectStatus;
  attachments?: string;
  courseId?: string;
  proposalId?: string;
  selectedFeedbackId?: string;
};

export type CompleteProjectParams = {
  completionSummary: string;
  technicalDetails: string;
  outcome: ProjectOutcome;
  publishToCommunity: boolean;
  completedAt: Date;
  files: ProjectFileUpload[];
};

export interface ProjectRepository {
  create(data: CreateProjectParams): Promise<Project>;
  update(id: string, data: UpdateProjectParams): Promise<Project>;
  delete(id: string): Promise<void>;
  findPaginated(params: ListParams): Promise<Paginated<Project>>;
  findById(id: string): Promise<Project | null>;
  findActiveByProposalId(proposalId: string): Promise<Project | null>;
  /** Sets the project as COMPLETED and stores its files atomically. */
  complete(id: string, data: CompleteProjectParams): Promise<Project>;
  isStudentAssigned(projectId: string, userId: string): Promise<boolean>;
  /** Completed, active projects whose authors opted in to publication. */
  findShowcasePaginated(params: ListParams): Promise<Paginated<ShowcaseProject>>;
  findFile(projectId: string, fileId: string): Promise<ProjectFileContent | null>;
}
