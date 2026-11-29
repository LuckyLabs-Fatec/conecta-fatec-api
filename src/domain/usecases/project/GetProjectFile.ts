import { ProjectNotFoundError } from "@/domain/errors/ProjectNotFoundError";
import { ProjectFileContent } from "@/domain/models/ProjectFile";
import { ProjectStatus } from "@/domain/models/Status";
import { ProjectRepository } from "@/domain/repositories/ProjectRepository";

export type GetProjectFileOptions = {
  /** Public access: only files of active, completed and published projects. */
  publishedOnly: boolean;
};

export class GetProjectFile {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async execute(projectId: string, fileId: string, options: GetProjectFileOptions): Promise<ProjectFileContent> {
    const project = await this.projectRepository.findById(projectId);
    const isPublic =
      project?.active === true && project.status === ProjectStatus.COMPLETED && project.publishToCommunity;

    if (!project || !project.active || (options.publishedOnly && !isPublic)) {
      throw new ProjectNotFoundError("File not found");
    }

    const file = await this.projectRepository.findFile(projectId, fileId);

    if (!file) {
      throw new ProjectNotFoundError("File not found");
    }

    return file;
  }
}
