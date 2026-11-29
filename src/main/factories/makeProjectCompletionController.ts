import { CompleteProject } from "@/domain/usecases/project/CompleteProject";
import { GetProjectFile } from "@/domain/usecases/project/GetProjectFile";
import { makeProposalNotifier } from "@/main/factories/makeProposalNotifier";
import { PrismaProjectRepository } from "@/infra/repositories/PrismaProjectRepository";
import { PrismaProposalRepository } from "@/infra/repositories/PrismaProposalRepository";
import { ProjectCompletionController } from "@/presentation/controllers/ProjectCompletionController";

export function makeProjectCompletionController(): ProjectCompletionController {
  const projectRepository = new PrismaProjectRepository();
  const proposalRepository = new PrismaProposalRepository();
  const notifier = makeProposalNotifier();

  const completeProject = new CompleteProject(projectRepository, async (project) => {
    const proposal = await proposalRepository.findById(project.proposalId).catch(() => null);

    if (proposal) {
      await notifier.projectCompleted(proposal, project);
    }
  });

  return new ProjectCompletionController(
    completeProject,
    { execute: (params) => projectRepository.findShowcasePaginated(params) },
    new GetProjectFile(projectRepository),
  );
}
