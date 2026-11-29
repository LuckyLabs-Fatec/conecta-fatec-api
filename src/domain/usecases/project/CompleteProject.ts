import { ForbiddenError } from "@/domain/errors/ForbiddenError";
import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { ProjectAlreadyCompletedError } from "@/domain/errors/ProjectAlreadyCompletedError";
import { ProjectNotFoundError } from "@/domain/errors/ProjectNotFoundError";
import { Project } from "@/domain/models/Project";
import { ProjectFileUpload } from "@/domain/models/ProjectFile";
import { ProjectOutcome, ProjectStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import { ProjectRepository } from "@/domain/repositories/ProjectRepository";
import { validateProjectFiles } from "@/domain/usecases/project/projectFileRules";

export const COMPLETION_TEXT_MIN_LENGTH = 30;
export const COMPLETION_TEXT_MAX_LENGTH = 5000;

export type CompleteProjectInput = {
  projectId: string;
  actor: { userId: string; role: UserRole };
  completionSummary: string;
  technicalDetails: string;
  outcome: ProjectOutcome;
  publishToCommunity: boolean;
  files: ProjectFileUpload[];
};

type ProjectCompletedListener = (project: Project) => Promise<void>;

const MANAGER_ROLES = [UserRole.MEDIATOR, UserRole.ADMIN];

function requireText(value: string, field: string): string {
  const text = value.trim();

  if (text.length < COMPLETION_TEXT_MIN_LENGTH) {
    throw new InvalidPayloadError(`${field} deve ter pelo menos ${COMPLETION_TEXT_MIN_LENGTH} caracteres`);
  }

  if (text.length > COMPLETION_TEXT_MAX_LENGTH) {
    throw new InvalidPayloadError(`${field} deve ter no máximo ${COMPLETION_TEXT_MAX_LENGTH} caracteres`);
  }

  return text;
}

/**
 * Closes a project (Trello épico 2). Only mediators/admins or students assigned
 * to the project can do it, and only once the mandatory texts are filled in.
 */
export class CompleteProject {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly onCompleted?: ProjectCompletedListener,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CompleteProjectInput): Promise<Project> {
    const completionSummary = requireText(input.completionSummary, "O resumo da conclusão");
    const technicalDetails = requireText(input.technicalDetails, "Os detalhes técnicos");
    validateProjectFiles(input.files);

    const project = await this.projectRepository.findById(input.projectId);

    if (!project || !project.active) {
      throw new ProjectNotFoundError();
    }

    await this.ensureCanComplete(input.projectId, input.actor);

    if (project.status === ProjectStatus.COMPLETED) {
      throw new ProjectAlreadyCompletedError();
    }

    const completed = await this.projectRepository.complete(input.projectId, {
      completionSummary,
      technicalDetails,
      outcome: input.outcome,
      publishToCommunity: input.publishToCommunity,
      completedAt: this.now(),
      files: input.files,
    });

    await this.onCompleted?.(completed);

    return completed;
  }

  private async ensureCanComplete(projectId: string, actor: CompleteProjectInput["actor"]): Promise<void> {
    if (MANAGER_ROLES.includes(actor.role)) return;

    if (actor.role === UserRole.STUDENT && (await this.projectRepository.isStudentAssigned(projectId, actor.userId))) {
      return;
    }

    throw new ForbiddenError("Apenas o mediador ou os alunos do projeto podem concluí-lo");
  }
}
