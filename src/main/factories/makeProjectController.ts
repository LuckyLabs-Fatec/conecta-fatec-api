import { makeProposalNotifier } from "@/main/factories/makeProposalNotifier";
import { PrismaProjectRepository } from "@/infra/repositories/PrismaProjectRepository";
import { PrismaProposalRepository } from "@/infra/repositories/PrismaProposalRepository";
import { ProjectController } from "@/presentation/controllers/ProjectController";

export function makeProjectController(): ProjectController {
  const projectRepository = new PrismaProjectRepository();
  const proposalRepository = new PrismaProposalRepository();
  const notifier = makeProposalNotifier();

  return new ProjectController(
    {
      async execute(data) {
        const project = await projectRepository.create(data);
        const proposal = await proposalRepository.findById(project.proposalId).catch(() => null);

        if (proposal) {
          await notifier.proposalConvertedToProject(proposal, project);
        }

        return project;
      },
    },
    {
      execute: (params) => projectRepository.findPaginated(params),
    },
    {
      execute: (id, data) => projectRepository.update(id, data),
    },
    {
      execute: (id) => projectRepository.delete(id),
    },
  );
}
