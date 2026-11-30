import { ProposalFiles } from "@/domain/usecases/proposal/ProposalFiles";
import { PrismaProposalFileRepository } from "@/infra/repositories/PrismaProposalFileRepository";
import { PrismaProposalRepository } from "@/infra/repositories/PrismaProposalRepository";
import { ProposalFileController } from "@/presentation/controllers/ProposalFileController";

export function makeProposalFileController(): ProposalFileController {
  return new ProposalFileController(
    new ProposalFiles(new PrismaProposalRepository(), new PrismaProposalFileRepository()),
  );
}
