import { ProposalFile, ProposalFileContent, ProposalFileUpload } from "@/domain/models/ProposalFile";

export interface ProposalFileRepository {
  addFiles(proposalId: string, files: ProposalFileUpload[]): Promise<ProposalFile[]>;
  listByProposal(proposalId: string): Promise<ProposalFile[]>;
  countByProposal(proposalId: string): Promise<number>;
  findFile(proposalId: string, fileId: string): Promise<ProposalFileContent | null>;
}
