import { ForbiddenError } from "@/domain/errors/ForbiddenError";
import { ProposalNotFoundError } from "@/domain/errors/ProposalNotFoundError";
import { Proposal } from "@/domain/models/Proposal";
import { ProposalFile, ProposalFileContent, ProposalFileUpload } from "@/domain/models/ProposalFile";
import { UserRole } from "@/domain/models/User";
import { ProposalFileRepository } from "@/domain/repositories/ProposalFileRepository";
import { ProposalRepository } from "@/domain/repositories/ProposalRepository";
import { validateProposalFiles } from "@/domain/usecases/proposal/proposalFileRules";

export type ProposalFileActor = {
  userId: string;
  role: UserRole;
};

/** Roles that can read any proposal (and so its attachments). */
const READER_ROLES: UserRole[] = [UserRole.STUDENT, UserRole.MEDIATOR, UserRole.ADMIN];

const isAuthor = (proposal: Proposal, actor: ProposalFileActor) => proposal.user.id === actor.userId;

export class ProposalFiles {
  constructor(
    private readonly proposalRepository: ProposalRepository,
    private readonly fileRepository: ProposalFileRepository,
  ) {}

  /** Only the author (or an admin) attaches files to a proposal. */
  async upload(proposalId: string, actor: ProposalFileActor, files: ProposalFileUpload[]): Promise<ProposalFile[]> {
    const proposal = await this.findActiveProposal(proposalId);

    if (!isAuthor(proposal, actor) && actor.role !== UserRole.ADMIN) {
      throw new ForbiddenError("Apenas o autor pode anexar arquivos à proposta");
    }

    const existingCount = await this.fileRepository.countByProposal(proposalId);
    validateProposalFiles(files, existingCount);

    return this.fileRepository.addFiles(proposalId, files);
  }

  async list(proposalId: string, actor: ProposalFileActor): Promise<ProposalFile[]> {
    await this.ensureCanRead(proposalId, actor);
    return this.fileRepository.listByProposal(proposalId);
  }

  async download(proposalId: string, fileId: string, actor: ProposalFileActor): Promise<ProposalFileContent> {
    await this.ensureCanRead(proposalId, actor);
    const file = await this.fileRepository.findFile(proposalId, fileId);

    if (!file) {
      throw new ProposalNotFoundError("File not found");
    }

    return file;
  }

  private async ensureCanRead(proposalId: string, actor: ProposalFileActor): Promise<void> {
    const proposal = await this.findActiveProposal(proposalId);

    if (!isAuthor(proposal, actor) && !READER_ROLES.includes(actor.role)) {
      // Hide the existence of other people's proposals from community users.
      throw new ProposalNotFoundError("File not found");
    }
  }

  private async findActiveProposal(proposalId: string): Promise<Proposal> {
    const proposal = await this.proposalRepository.findById(proposalId);

    if (!proposal || !proposal.active) {
      throw new ProposalNotFoundError();
    }

    return proposal;
  }
}
