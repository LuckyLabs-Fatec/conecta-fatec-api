import { CreateProjectFromProposal } from "@/domain/usecases/project/CreateProjectFromProposal";
import { makeProposalNotifier } from "@/main/factories/makeProposalNotifier";
import { PrismaProjectRepository } from "@/infra/repositories/PrismaProjectRepository";
import { PrismaProposalRepository } from "@/infra/repositories/PrismaProposalRepository";
import { ProjectController } from "@/presentation/controllers/ProjectController";

export function makeProjectController(): ProjectController {
  const projectRepository = new PrismaProjectRepository();
  const proposalRepository = new PrismaProposalRepository();
  const createProjectFromProposal = new CreateProjectFromProposal(
    projectRepository,
    proposalRepository,
    makeProposalNotifier(),
  );

  return new ProjectController(
    createProjectFromProposal,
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
