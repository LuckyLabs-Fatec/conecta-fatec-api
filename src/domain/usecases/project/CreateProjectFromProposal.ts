import { ConflictError } from "@/domain/errors/ConflictError";
import { ProposalNotFoundError } from "@/domain/errors/ProposalNotFoundError";
import { Project } from "@/domain/models/Project";
import { Proposal } from "@/domain/models/Proposal";
import { ProjectStatus } from "@/domain/models/Status";
import { ProjectRepository } from "@/domain/repositories/ProjectRepository";
import { ProposalRepository } from "@/domain/repositories/ProposalRepository";
import { assertCanConvertToProject } from "@/domain/usecases/proposal/proposalWorkflow";

/** Matches the `projects.title` column (VARCHAR(100)). */
export const PROJECT_TITLE_MAX_LENGTH = 100;

export type CreateProjectFromProposalInput = {
  proposalId: string;
  courseId: string;
  /** Defaults to the proposal title. */
  title?: string;
  /** Defaults to the proposal description. */
  description?: string;
  deadline?: Date;
  /** Defaults to PENDING. COMPLETED is not allowed here. */
  status?: ProjectStatus;
  attachments?: string;
  selectedFeedbackId?: string;
};

type Notifier = {
  proposalConvertedToProject(proposal: Proposal, project: Project): Promise<void>;
};

/**
 * Opens a project from an approved proposal. A proposal can have at most one
 * active project; once converted it is frozen (see proposalWorkflow).
 */
export class CreateProjectFromProposal {
  constructor(
    private readonly projectRepository: Pick<ProjectRepository, "create" | "findActiveByProposalId">,
    private readonly proposalRepository: Pick<ProposalRepository, "findById">,
    private readonly notifier: Notifier,
  ) {}

  async execute(input: CreateProjectFromProposalInput): Promise<Project> {
    const proposal = await this.proposalRepository.findById(input.proposalId);

    if (!proposal) {
      throw new ProposalNotFoundError();
    }

    assertCanConvertToProject(proposal);

    // Guards against a stale `project` summary (e.g. concurrent requests).
    const existing = await this.projectRepository.findActiveByProposalId(proposal.id);

    if (existing) {
      throw new ConflictError("Esta proposta já possui um projeto");
    }

    const title = (input.title?.trim() || proposal.title).slice(0, PROJECT_TITLE_MAX_LENGTH);
    const description = input.description?.trim() || proposal.description;

    const project = await this.projectRepository.create({
      title,
      description,
      deadline: input.deadline,
      status: input.status ?? ProjectStatus.PENDING,
      attachments: input.attachments,
      courseId: input.courseId,
      proposalId: proposal.id,
      selectedFeedbackId: input.selectedFeedbackId,
    });

    await this.notifier.proposalConvertedToProject(proposal, project);

    return project;
  }
}
