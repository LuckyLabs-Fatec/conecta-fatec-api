/** Attachment sent with a proposal; the binary content is only loaded on download. */
export interface ProposalFile {
  id: string;
  proposalId: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: Date;
}

export interface ProposalFileContent extends ProposalFile {
  data: Buffer;
}

export type ProposalFileUpload = {
  fileName: string;
  mimeType: string;
  data: Buffer;
};
