import { ProjectStatus as PrismaProjectStatus, ProposalStatus as PrismaProposalStatus } from "@prisma/client";

import { Proposal } from "@/domain/models/Proposal";
import { ProjectStatus, ProposalStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import {
  ClassifyProposalParams,
  CreateProposalParams,
  ListProposalsParams,
  ListUserProposalsParams,
  PaginatedProposals,
  ProposalRepository,
  UpdateProposalParams,
} from "@/domain/repositories/ProposalRepository";
import { getPrismaClient } from "@/infra/database/prisma/client";

/** Author plus the active project (if any) opened from the proposal. */
export const PROPOSAL_INCLUDE = {
  createdBy: true,
  projects: {
    where: { active: true },
    select: { id: true, status: true },
    take: 1,
  },
} as const;

type ProposalInclude = typeof PROPOSAL_INCLUDE;

type PrismaClientLike = {
  proposal: {
    create(args: {
      data: {
        title: string;
        description: string;
        submissionDate: Date;
        status: PrismaProposalStatus;
        attachments: Buffer;
        optionalContactPhone?: string;
        optionalContactPhoneIsWhats?: boolean;
        optionalContactEmail?: string;
        createdBy: {
          connect: {
            id: string;
          };
        };
      };
      include: ProposalInclude;
    }): Promise<ProposalRecord>;
    update(args: {
      where: {
        id: string;
      };
      data: {
        title?: string;
        description?: string;
        submissionDate?: Date;
        status?: PrismaProposalStatus;
        attachments?: Buffer;
        optionalContactPhone?: string;
        optionalContactPhoneIsWhats?: boolean;
        optionalContactEmail?: string;
        active?: boolean;
        suggestedCourseId?: string | null;
        classificationConfidence?: number | null;
        classificationReason?: string | null;
        classifiedAt?: Date | null;
        mediatorNotes?: string | null;
        reviewedAt?: Date;
      };
      include: ProposalInclude;
    }): Promise<ProposalRecord>;
    findUnique(args: {
      where: { id: string };
      include: ProposalInclude;
    }): Promise<ProposalRecord | null>;
    findMany(args?: {
      skip?: number;
      take?: number;
      orderBy?: {
        submissionDate?: "asc" | "desc";
      };
      where?: {
        createdByUserId?: string;
        active?: boolean;
      };
      include?: ProposalInclude;
    }): Promise<ProposalRecord[]>;
    count(args?: {
      where?: {
        createdByUserId?: string;
        active?: boolean;
      };
    }): Promise<number>;
  };
};

type UserRecord = {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
  role: UserRole;
};

type ProposalRecord = {
  id: string;
  title: string;
  description: string;
  submissionDate: Date;
  status: PrismaProposalStatus;
  attachments: Buffer;
  optionalContactPhone: string | null;
  optionalContactPhoneIsWhats: boolean;
  optionalContactEmail: string | null;
  active: boolean;
  createdBy: UserRecord;
  suggestedCourseId: string | null;
  classificationConfidence: number | null;
  classificationReason: string | null;
  classifiedAt: Date | null;
  mediatorNotes?: string | null;
  reviewedAt?: Date | null;
  projects?: Array<{ id: string; status: PrismaProjectStatus }>;
};

function mapProposal(record: ProposalRecord): Proposal {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    submissionDate: record.submissionDate,
    status: record.status as ProposalStatus,
    attachments: record.attachments,
    optionalContactPhone: record.optionalContactPhone ?? undefined,
    optionalContactPhoneIsWhats: record.optionalContactPhoneIsWhats,
    optionalContactEmail: record.optionalContactEmail ?? undefined,
    active: record.active,
    user: {
      id: record.createdBy.id,
      email: record.createdBy.email,
      name: record.createdBy.name ?? undefined,
      avatar: record.createdBy.avatar ?? undefined,
      role: record.createdBy.role,
    },
    suggestedCourseId: record.suggestedCourseId ?? undefined,
    classificationConfidence: record.classificationConfidence ?? undefined,
    classificationReason: record.classificationReason ?? undefined,
    classifiedAt: record.classifiedAt ?? undefined,
    mediatorNotes: record.mediatorNotes ?? undefined,
    reviewedAt: record.reviewedAt ?? undefined,
    project: record.projects?.[0]
      ? { id: record.projects[0].id, status: record.projects[0].status as ProjectStatus }
      : undefined,
  };
}

export class PrismaProposalRepository implements ProposalRepository {
  constructor(
    private readonly db: PrismaClientLike = getPrismaClient() as unknown as PrismaClientLike,
  ) {}

  async create(data: CreateProposalParams): Promise<Proposal> {
    const createdProposal = await this.db.proposal.create({
      data: {
        title: data.title,
        description: data.description,
        submissionDate: data.submissionDate,
        status: data.status as PrismaProposalStatus,
        attachments: data.attachments,
        optionalContactPhone: data.optionalContactPhone,
        optionalContactPhoneIsWhats: data.optionalContactPhoneIsWhats ?? false,
        optionalContactEmail: data.optionalContactEmail,
        createdBy: {
          connect: {
            id: data.createdByUserId,
          },
        },
      },
      include: PROPOSAL_INCLUDE,
    });

    return mapProposal(createdProposal);
  }

  async findById(id: string): Promise<Proposal | null> {
    const proposal = await this.db.proposal.findUnique({
      where: { id },
      include: PROPOSAL_INCLUDE,
    });

    return proposal ? mapProposal(proposal) : null;
  }

  async classify(id: string, data: ClassifyProposalParams): Promise<Proposal> {
    const updated = await this.db.proposal.update({
      where: { id },
      data: {
        suggestedCourseId: data.suggestedCourseId,
        classificationConfidence: data.classificationConfidence,
        classificationReason: data.classificationReason,
        classifiedAt: data.classifiedAt,
      },
      include: PROPOSAL_INCLUDE,
    });

    return mapProposal(updated);
  }

  async update(id: string, data: UpdateProposalParams): Promise<Proposal> {
    const updateData: {
      title?: string;
      description?: string;
      submissionDate?: Date;
      status?: PrismaProposalStatus;
      attachments?: Buffer;
      optionalContactPhone?: string;
      optionalContactPhoneIsWhats?: boolean;
      optionalContactEmail?: string;
      mediatorNotes?: string | null;
      reviewedAt?: Date;
    } = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.submissionDate !== undefined) updateData.submissionDate = data.submissionDate;
    if (data.status !== undefined) updateData.status = data.status as PrismaProposalStatus;
    if (data.attachments !== undefined) updateData.attachments = data.attachments;
    if (data.optionalContactPhone !== undefined)
      updateData.optionalContactPhone = data.optionalContactPhone;
    if (data.optionalContactPhoneIsWhats !== undefined)
      updateData.optionalContactPhoneIsWhats = data.optionalContactPhoneIsWhats;
    if (data.optionalContactEmail !== undefined)
      updateData.optionalContactEmail = data.optionalContactEmail;
    if (data.mediatorNotes !== undefined) updateData.mediatorNotes = data.mediatorNotes;
    if (data.reviewedAt !== undefined) updateData.reviewedAt = data.reviewedAt;

    const updatedProposal = await this.db.proposal.update({
      where: { id },
      data: updateData,
      include: PROPOSAL_INCLUDE,
    });

    return mapProposal(updatedProposal);
  }

  async delete(id: string): Promise<void> {
    await this.db.proposal.update({
      where: { id },
      data: { active: false },
      include: PROPOSAL_INCLUDE,
    });
  }

  async findPaginated(params: ListProposalsParams): Promise<PaginatedProposals> {
    const skip = (params.page - 1) * params.limit;
    const where = { active: true };

    const [totalItems, proposals] = await Promise.all([
      this.db.proposal.count({ where }),
      this.db.proposal.findMany({
        skip,
        take: params.limit,
        orderBy: { submissionDate: "desc" },
        where,
        include: PROPOSAL_INCLUDE,
      }),
    ]);

    return {
      items: proposals.map(mapProposal),
      page: params.page,
      limit: params.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / params.limit)),
    };
  }

  async findPaginatedByUser(params: ListUserProposalsParams): Promise<PaginatedProposals> {
    const skip = (params.page - 1) * params.limit;
    const where = { createdByUserId: params.userId, active: true };

    const [totalItems, proposals] = await Promise.all([
      this.db.proposal.count({ where }),
      this.db.proposal.findMany({
        skip,
        take: params.limit,
        orderBy: { submissionDate: "desc" },
        where,
        include: PROPOSAL_INCLUDE,
      }),
    ]);

    return {
      items: proposals.map(mapProposal),
      page: params.page,
      limit: params.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / params.limit)),
    };
  }
}
