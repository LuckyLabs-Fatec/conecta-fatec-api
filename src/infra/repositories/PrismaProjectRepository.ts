import {
  ProjectFileKind as PrismaProjectFileKind,
  ProjectOutcome as PrismaProjectOutcome,
  ProjectStatus as PrismaProjectStatus,
} from "@prisma/client";

import { Project, ProjectMember, ShowcaseProject } from "@/domain/models/Project";
import { ProjectFile, ProjectFileContent, ProjectFileKind } from "@/domain/models/ProjectFile";
import { ProjectOutcome, ProjectStatus } from "@/domain/models/Status";
import {
  CompleteProjectParams,
  CreateProjectParams,
  ProjectRepository,
  UpdateProjectParams,
} from "@/domain/repositories/ProjectRepository";
import { ListParams, Paginated } from "@/domain/repositories/Pagination";
import { getPrismaClient } from "@/infra/database/prisma/client";
import { getPagination, toPaginated } from "@/infra/repositories/pagination";

type ProjectRecord = {
  id: string;
  title: string;
  description: string;
  deadline: Date | null;
  status: PrismaProjectStatus;
  attachments: string | null;
  active: boolean;
  courseId: string;
  proposalId: string;
  selectedFeedbackId: string | null;
  completionSummary?: string | null;
  technicalDetails?: string | null;
  outcome?: PrismaProjectOutcome | null;
  publishToCommunity?: boolean;
  completedAt?: Date | null;
  course?: { name: string };
  students?: Array<{
    groupName: string | null;
    user: { id: string; name: string | null; email: string };
  }>;
};

type ProjectFileRecord = {
  id: string;
  projectId: string;
  kind: PrismaProjectFileKind;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: Date;
};

type ProjectFileContentRecord = ProjectFileRecord & { data: Uint8Array };

type ShowcaseRecord = ProjectRecord & {
  course: { name: string };
  files: ProjectFileRecord[];
};

/** Columns returned for file listings; never includes the binary content. */
const FILE_METADATA_SELECT = {
  id: true,
  projectId: true,
  kind: true,
  fileName: true,
  mimeType: true,
  size: true,
  createdAt: true,
} as const;

/** Course name and assigned students, shown on the projects dashboard. */
const PROJECT_LIST_INCLUDE = {
  course: { select: { name: true } },
  students: {
    where: { active: true },
    select: {
      groupName: true,
      user: { select: { id: true, name: true, email: true } },
    },
  },
} as const;

type ShowcaseWhere = {
  active: true;
  status: PrismaProjectStatus;
  publishToCommunity: true;
};

type ProjectUpdateData = {
  title?: string;
  description?: string;
  deadline?: Date;
  status?: PrismaProjectStatus;
  attachments?: string;
  active?: boolean;
  course?: { connect: { id: string } };
  proposal?: { connect: { id: string } };
  selectedFeedback?: { connect: { id: string } } | { disconnect: true };
  completionSummary?: string;
  technicalDetails?: string;
  outcome?: PrismaProjectOutcome;
  publishToCommunity?: boolean;
  completedAt?: Date;
};

type TransactionClient = {
  project: {
    update(args: { where: { id: string }; data: ProjectUpdateData }): Promise<ProjectRecord>;
  };
  projectFile: {
    createMany(args: {
      data: Array<{
        projectId: string;
        kind: PrismaProjectFileKind;
        fileName: string;
        mimeType: string;
        size: number;
        data: Uint8Array<ArrayBuffer>;
      }>;
    }): Promise<unknown>;
  };
};

type PrismaClientLike = {
  project: {
    create(args: {
      data: {
        title: string;
        description: string;
        deadline?: Date;
        status: PrismaProjectStatus;
        attachments?: string;
        course: { connect: { id: string } };
        proposal: { connect: { id: string } };
        selectedFeedback?: { connect: { id: string } };
      };
    }): Promise<ProjectRecord>;
    update(args: { where: { id: string }; data: ProjectUpdateData }): Promise<ProjectRecord>;
    findMany(args: {
      skip: number;
      take: number;
      orderBy: { deadline: "desc" } | { completedAt: "desc" };
      where: { active: boolean } | ShowcaseWhere;
      include?:
        | typeof PROJECT_LIST_INCLUDE
        | {
          course: { select: { name: true } };
          files: { select: typeof FILE_METADATA_SELECT; orderBy: { createdAt: "asc" } };
        };
    }): Promise<ProjectRecord[]>;
    findFirst(args: {
      where: { proposalId: string; active: true };
    }): Promise<ProjectRecord | null>;
    count(args: { where: { active: boolean } | ShowcaseWhere }): Promise<number>;
    findUnique(args: { where: { id: string } }): Promise<ProjectRecord | null>;
  };
  projectStudent: {
    count(args: { where: { projectId: string; userId: string; active: true } }): Promise<number>;
  };
  projectFile: {
    findFirst(args: { where: { id: string; projectId: string } }): Promise<ProjectFileContentRecord | null>;
  };
  $transaction<T>(fn: (tx: TransactionClient) => Promise<T>): Promise<T>;
};

const mapProject = (project: ProjectRecord): Project => ({
  id: project.id,
  title: project.title,
  description: project.description,
  deadline: project.deadline ?? undefined,
  status: project.status as ProjectStatus,
  attachments: project.attachments ?? undefined,
  active: project.active,
  courseId: project.courseId,
  proposalId: project.proposalId,
  selectedFeedbackId: project.selectedFeedbackId ?? undefined,
  completionSummary: project.completionSummary ?? undefined,
  technicalDetails: project.technicalDetails ?? undefined,
  outcome: (project.outcome as ProjectOutcome | null | undefined) ?? undefined,
  publishToCommunity: project.publishToCommunity ?? false,
  completedAt: project.completedAt ?? undefined,
  courseName: project.course?.name,
  students: project.students?.map(
    (student): ProjectMember => ({
      userId: student.user.id,
      name: student.user.name ?? undefined,
      email: student.user.email,
      groupName: student.groupName ?? undefined,
    }),
  ),
});

const mapFile = (file: ProjectFileRecord): ProjectFile => ({
  id: file.id,
  projectId: file.projectId,
  kind: file.kind as ProjectFileKind,
  fileName: file.fileName,
  mimeType: file.mimeType,
  size: file.size,
  createdAt: file.createdAt,
});

const mapShowcase = (project: ShowcaseRecord): ShowcaseProject => ({
  id: project.id,
  title: project.title,
  description: project.description,
  completionSummary: project.completionSummary ?? "",
  technicalDetails: project.technicalDetails ?? "",
  outcome: project.outcome as ProjectOutcome,
  completedAt: project.completedAt ?? new Date(0),
  courseName: project.course.name,
  files: project.files.map(mapFile),
});

const SHOWCASE_WHERE: ShowcaseWhere = {
  active: true,
  status: PrismaProjectStatus.COMPLETED,
  publishToCommunity: true,
};

export class PrismaProjectRepository implements ProjectRepository {
  constructor(
    private readonly db: PrismaClientLike = getPrismaClient() as unknown as PrismaClientLike,
  ) {}

  async create(data: CreateProjectParams): Promise<Project> {
    const project = await this.db.project.create({
      data: {
        title: data.title,
        description: data.description,
        deadline: data.deadline,
        status: data.status as PrismaProjectStatus,
        attachments: data.attachments,
        course: { connect: { id: data.courseId } },
        proposal: { connect: { id: data.proposalId } },
        ...(data.selectedFeedbackId
          ? { selectedFeedback: { connect: { id: data.selectedFeedbackId } } }
          : {}),
      },
    });

    return mapProject(project);
  }

  async update(id: string, data: UpdateProjectParams): Promise<Project> {
    const updateData: ProjectUpdateData = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.deadline !== undefined) updateData.deadline = data.deadline;
    if (data.status !== undefined) updateData.status = data.status as PrismaProjectStatus;
    if (data.attachments !== undefined) updateData.attachments = data.attachments;
    if (data.courseId !== undefined) updateData.course = { connect: { id: data.courseId } };
    if (data.proposalId !== undefined) updateData.proposal = { connect: { id: data.proposalId } };
    if (data.selectedFeedbackId !== undefined) {
      updateData.selectedFeedback = data.selectedFeedbackId
        ? { connect: { id: data.selectedFeedbackId } }
        : { disconnect: true };
    }

    const project = await this.db.project.update({ where: { id }, data: updateData });

    return mapProject(project);
  }

  async delete(id: string): Promise<void> {
    await this.db.project.update({
      where: { id },
      data: { active: false },
    });
  }

  async findPaginated(params: ListParams): Promise<Paginated<Project>> {
    const where = { active: true };

    const [totalItems, projects] = await Promise.all([
      this.db.project.count({ where }),
      this.db.project.findMany({
        ...getPagination(params),
        orderBy: { deadline: "desc" },
        where,
        include: PROJECT_LIST_INCLUDE,
      }),
    ]);

    return toPaginated(projects.map(mapProject), params, totalItems);
  }

  async findById(id: string): Promise<Project | null> {
    const project = await this.db.project.findUnique({ where: { id } });

    return project ? mapProject(project) : null;
  }

  async findActiveByProposalId(proposalId: string): Promise<Project | null> {
    const project = await this.db.project.findFirst({ where: { proposalId, active: true } });

    return project ? mapProject(project) : null;
  }

  async complete(id: string, data: CompleteProjectParams): Promise<Project> {
    const project = await this.db.$transaction(async (tx) => {
      const updated = await tx.project.update({
        where: { id },
        data: {
          status: PrismaProjectStatus.COMPLETED,
          completionSummary: data.completionSummary,
          technicalDetails: data.technicalDetails,
          outcome: data.outcome as PrismaProjectOutcome,
          publishToCommunity: data.publishToCommunity,
          completedAt: data.completedAt,
        },
      });

      if (data.files.length > 0) {
        await tx.projectFile.createMany({
          data: data.files.map((file) => ({
            projectId: id,
            kind: file.kind as PrismaProjectFileKind,
            fileName: file.fileName,
            mimeType: file.mimeType,
            size: file.data.length,
            data: new Uint8Array(file.data),
          })),
        });
      }

      return updated;
    });

    return mapProject(project);
  }

  async isStudentAssigned(projectId: string, userId: string): Promise<boolean> {
    const count = await this.db.projectStudent.count({ where: { projectId, userId, active: true } });

    return count > 0;
  }

  async findShowcasePaginated(params: ListParams): Promise<Paginated<ShowcaseProject>> {
    const [totalItems, projects] = await Promise.all([
      this.db.project.count({ where: SHOWCASE_WHERE }),
      this.db.project.findMany({
        ...getPagination(params),
        orderBy: { completedAt: "desc" },
        where: SHOWCASE_WHERE,
        include: {
          course: { select: { name: true } },
          files: { select: FILE_METADATA_SELECT, orderBy: { createdAt: "asc" } },
        },
      }) as Promise<ShowcaseRecord[]>,
    ]);

    return toPaginated(projects.map(mapShowcase), params, totalItems);
  }

  async findFile(projectId: string, fileId: string): Promise<ProjectFileContent | null> {
    const file = await this.db.projectFile.findFirst({ where: { id: fileId, projectId } });

    return file ? { ...mapFile(file), data: Buffer.from(file.data) } : null;
  }
}
