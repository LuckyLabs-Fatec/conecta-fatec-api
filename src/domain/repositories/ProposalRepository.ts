import { Proposal } from "@/domain/models/Proposal";
import { ProposalStatus } from "@/domain/models/Status";

export type CreateProposalParams = {
  title: string;
  description: string;
  submissionDate: Date;
  status: ProposalStatus;
  attachments: Buffer;
  createdByUserId: string;
  optionalContactPhone?: string;
  optionalContactPhoneIsWhats?: boolean;
  optionalContactEmail?: string;
};

export type UpdateProposalParams = {
  title?: string;
  description?: string;
  submissionDate?: Date;
  status?: ProposalStatus;
  attachments?: Buffer;
  optionalContactPhone?: string;
  optionalContactPhoneIsWhats?: boolean;
  optionalContactEmail?: string;
  mediatorNotes?: string | null;
  reviewedAt?: Date;
};

export type ClassifyProposalParams = {
  suggestedCourseId: string;
  classificationConfidence: number;
  classificationReason: string;
  classifiedAt: Date;
};

export type ListProposalsParams = {
  page: number;
  limit: number;
};

export type ListUserProposalsParams = ListProposalsParams & {
  userId: string;
};

export type PaginatedProposals = {
  items: Proposal[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export interface ProposalRepository {
  create(data: CreateProposalParams): Promise<Proposal>;
  update(id: string, data: UpdateProposalParams): Promise<Proposal>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Proposal | null>;
  classify(id: string, data: ClassifyProposalParams): Promise<Proposal>;
  findPaginated(params: ListProposalsParams): Promise<PaginatedProposals>;
  findPaginatedByUser(params: ListUserProposalsParams): Promise<PaginatedProposals>;
}
