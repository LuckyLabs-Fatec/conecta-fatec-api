import { describe, expect, it, vi } from "vitest";

import { PrismaProjectRepository } from "./PrismaProjectRepository";

import { ProjectFileKind } from "@/domain/models/ProjectFile";
import { ProjectOutcome, ProjectStatus } from "@/domain/models/Status";

describe("PrismaProjectRepository", () => {
  it("should create and return mapped project", async () => {
    const deadline = new Date("2026-06-30T00:00:00.000Z");
    const create = vi.fn().mockResolvedValue({
      id: "project-id",
      title: "Campus Mobility Platform",
      description: "Build a prototype",
      deadline,
      status: ProjectStatus.IN_DEVELOPMENT,
      attachments: "brief",
      active: true,
      courseId: "course-id",
      proposalId: "proposal-id",
      selectedFeedbackId: null,
    });

    const sut = new PrismaProjectRepository(makeDb({ create, findMany: vi.fn(), count: vi.fn(), update: vi.fn() }));

    const project = await sut.create({
      title: "Campus Mobility Platform",
      description: "Build a prototype",
      deadline,
      status: ProjectStatus.IN_DEVELOPMENT,
      attachments: "brief",
      courseId: "course-id",
      proposalId: "proposal-id",
    });

    expect(create).toHaveBeenCalledWith({
      data: {
        title: "Campus Mobility Platform",
        description: "Build a prototype",
        deadline,
        status: ProjectStatus.IN_DEVELOPMENT,
        attachments: "brief",
        course: { connect: { id: "course-id" } },
        proposal: { connect: { id: "proposal-id" } },
      },
    });
    expect(project).toEqual({
      id: "project-id",
      title: "Campus Mobility Platform",
      description: "Build a prototype",
      deadline,
      status: ProjectStatus.IN_DEVELOPMENT,
      attachments: "brief",
      active: true,
      courseId: "course-id",
      proposalId: "proposal-id",
      selectedFeedbackId: undefined,
      publishToCommunity: false,
    });
  });

  it("should create project with selectedFeedbackId when provided", async () => {
    const deadline = new Date("2026-06-30T00:00:00.000Z");
    const create = vi.fn().mockResolvedValue({
      id: "project-id",
      title: "Campus Mobility Platform",
      description: "Build a prototype",
      deadline,
      status: ProjectStatus.IN_DEVELOPMENT,
      attachments: "brief",
      active: true,
      courseId: "course-id",
      proposalId: "proposal-id",
      selectedFeedbackId: "feedback-id",
    });

    const sut = new PrismaProjectRepository(makeDb({ create, findMany: vi.fn(), count: vi.fn(), update: vi.fn() }));

    const project = await sut.create({
      title: "Campus Mobility Platform",
      description: "Build a prototype",
      deadline,
      status: ProjectStatus.IN_DEVELOPMENT,
      attachments: "brief",
      courseId: "course-id",
      proposalId: "proposal-id",
      selectedFeedbackId: "feedback-id",
    });

    expect(create).toHaveBeenCalledWith({
      data: {
        title: "Campus Mobility Platform",
        description: "Build a prototype",
        deadline,
        status: ProjectStatus.IN_DEVELOPMENT,
        attachments: "brief",
        course: { connect: { id: "course-id" } },
        proposal: { connect: { id: "proposal-id" } },
        selectedFeedback: { connect: { id: "feedback-id" } },
      },
    });
    expect(project.selectedFeedbackId).toBe("feedback-id");
  });

  it("should find paginated projects", async () => {
    const deadline = new Date("2026-06-30T00:00:00.000Z");
    const projects = [
      {
        id: "project-id-1",
        title: "Project 1",
        description: "Description 1",
        deadline,
        status: ProjectStatus.IN_DEVELOPMENT,
        attachments: "brief1",
        courseId: "course-id",
        proposalId: "proposal-id-1",
        selectedFeedbackId: null,
      },
      {
        id: "project-id-2",
        title: "Project 2",
        description: "Description 2",
        deadline,
        status: ProjectStatus.IN_DEVELOPMENT,
        attachments: "brief2",
        courseId: "course-id",
        proposalId: "proposal-id-2",
        selectedFeedbackId: null,
      },
    ];

    const findMany = vi.fn().mockResolvedValue(projects);
    const count = vi.fn().mockResolvedValue(2);

    const sut = new PrismaProjectRepository(makeDb({ create: vi.fn(), findMany, count, update: vi.fn() }));

    const result = await sut.findPaginated({ page: 1, limit: 10 });

    expect(count).toHaveBeenCalled();
    expect(findMany).toHaveBeenCalledWith({
      skip: 0,
      take: 10,
      orderBy: { deadline: "desc" },
      where: { active: true },
      include: expect.objectContaining({ course: { select: { name: true } } }),
    });
    expect(result.items).toHaveLength(2);
    expect(result.page).toBe(1);
    expect(result.limit).toBe(10);
    expect(result.totalItems).toBe(2);
  });

  it("should find paginated projects on second page", async () => {
    const deadline = new Date("2026-06-30T00:00:00.000Z");
    const projects = [
      {
        id: "project-id-3",
        title: "Project 3",
        description: "Description 3",
        deadline,
        status: ProjectStatus.IN_DEVELOPMENT,
        attachments: "brief3",
        courseId: "course-id",
        proposalId: "proposal-id-3",
        selectedFeedbackId: null,
      },
    ];

    const findMany = vi.fn().mockResolvedValue(projects);
    const count = vi.fn().mockResolvedValue(15);

    const sut = new PrismaProjectRepository(makeDb({ create: vi.fn(), findMany, count, update: vi.fn() }));

    const result = await sut.findPaginated({ page: 2, limit: 10 });

    expect(findMany).toHaveBeenCalledWith({
      skip: 10,
      take: 10,
      orderBy: { deadline: "desc" },
      where: { active: true },
      include: expect.objectContaining({ course: { select: { name: true } } }),
    });
    expect(result.items).toHaveLength(1);
    expect(result.page).toBe(2);
    expect(result.limit).toBe(10);
    expect(result.totalItems).toBe(15);
  });

  it("should handle projects with null deadline, attachments and selectedFeedbackId", async () => {
    const projects = [
      {
        id: "project-id-4",
        title: "Project 4",
        description: "Description 4",
        deadline: null,
        status: ProjectStatus.PENDING,
        attachments: null,
        active: true,
        courseId: "course-id",
        proposalId: "proposal-id-4",
        selectedFeedbackId: null,
      },
    ];

    const findMany = vi.fn().mockResolvedValue(projects);
    const count = vi.fn().mockResolvedValue(1);

    const sut = new PrismaProjectRepository(makeDb({ create: vi.fn(), findMany, count, update: vi.fn() }));

    const result = await sut.findPaginated({ page: 1, limit: 10 });

    expect(result.items[0]).toEqual({
      id: "project-id-4",
      title: "Project 4",
      description: "Description 4",
      deadline: undefined,
      status: ProjectStatus.PENDING,
      attachments: undefined,
      active: true,
      courseId: "course-id",
      proposalId: "proposal-id-4",
      selectedFeedbackId: undefined,
      publishToCommunity: false,
    });
  });

  describe("project completion", () => {
    const completedAt = new Date("2026-11-29T12:00:00.000Z");
    const completedRecord = {
      id: "project-id",
      title: "Horta",
      description: "Horta comunitária",
      deadline: null,
      status: ProjectStatus.COMPLETED,
      attachments: null,
      active: true,
      courseId: "course-id",
      proposalId: "proposal-id",
      selectedFeedbackId: null,
      completionSummary: "summary",
      technicalDetails: "details",
      outcome: ProjectOutcome.SUCCESS,
      publishToCommunity: true,
      completedAt,
    };

    it("updates the project and stores the files inside a transaction", async () => {
      const txUpdate = vi.fn().mockResolvedValue(completedRecord);
      const createMany = vi.fn();
      const $transaction = vi.fn((fn: (tx: unknown) => Promise<unknown>) =>
        fn({ project: { update: txUpdate }, projectFile: { createMany } }),
      );
      const sut = new PrismaProjectRepository(makeDb({}, { $transaction }));
      const data = Buffer.from([0x25, 0x50, 0x44, 0x46]);

      const project = await sut.complete("project-id", {
        completionSummary: "summary",
        technicalDetails: "details",
        outcome: ProjectOutcome.SUCCESS,
        publishToCommunity: true,
        completedAt,
        files: [{ kind: ProjectFileKind.REPORT, fileName: "r.pdf", mimeType: "application/pdf", data }],
      });

      expect(txUpdate).toHaveBeenCalledWith({
        where: { id: "project-id" },
        data: {
          status: ProjectStatus.COMPLETED,
          completionSummary: "summary",
          technicalDetails: "details",
          outcome: ProjectOutcome.SUCCESS,
          publishToCommunity: true,
          completedAt,
        },
      });
      expect(createMany).toHaveBeenCalledWith({
        data: [
          expect.objectContaining({
            projectId: "project-id",
            kind: ProjectFileKind.REPORT,
            fileName: "r.pdf",
            mimeType: "application/pdf",
            size: 4,
          }),
        ],
      });
      expect(project).toMatchObject({ status: ProjectStatus.COMPLETED, outcome: ProjectOutcome.SUCCESS, completedAt });
    });

    it("skips the file insert when no files are sent", async () => {
      const createMany = vi.fn();
      const $transaction = vi.fn((fn: (tx: unknown) => Promise<unknown>) =>
        fn({ project: { update: vi.fn().mockResolvedValue(completedRecord) }, projectFile: { createMany } }),
      );
      const sut = new PrismaProjectRepository(makeDb({}, { $transaction }));

      await sut.complete("project-id", {
        completionSummary: "summary",
        technicalDetails: "details",
        outcome: ProjectOutcome.UNSUCCESSFUL,
        publishToCommunity: false,
        completedAt,
        files: [],
      });

      expect(createMany).not.toHaveBeenCalled();
    });

    it("lists only published completed projects in the showcase", async () => {
      const findMany = vi.fn().mockResolvedValue([
        { ...completedRecord, course: { name: "ADS" }, files: [] },
      ]);
      const count = vi.fn().mockResolvedValue(1);
      const sut = new PrismaProjectRepository(makeDb({ findMany, count }));

      const result = await sut.findShowcasePaginated({ page: 1, limit: 10 });

      const where = { active: true, status: ProjectStatus.COMPLETED, publishToCommunity: true };
      expect(count).toHaveBeenCalledWith({ where });
      expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where, orderBy: { completedAt: "desc" } }));
      expect(result.items[0]).toMatchObject({ id: "project-id", courseName: "ADS", outcome: ProjectOutcome.SUCCESS });
    });

    it("checks whether a student is assigned to the project", async () => {
      const count = vi.fn().mockResolvedValue(1);
      const sut = new PrismaProjectRepository(makeDb({}, { projectStudent: { count } }));

      await expect(sut.isStudentAssigned("project-id", "user-id")).resolves.toBe(true);
      expect(count).toHaveBeenCalledWith({ where: { projectId: "project-id", userId: "user-id", active: true } });
    });

    it("returns the file content scoped to the project", async () => {
      const findFirst = vi.fn().mockResolvedValue({
        id: "file-id",
        projectId: "project-id",
        kind: ProjectFileKind.PHOTO,
        fileName: "a.png",
        mimeType: "image/png",
        size: 2,
        createdAt: completedAt,
        data: new Uint8Array([1, 2]),
      });
      const sut = new PrismaProjectRepository(makeDb({}, { projectFile: { findFirst } }));

      const file = await sut.findFile("project-id", "file-id");

      expect(findFirst).toHaveBeenCalledWith({ where: { id: "file-id", projectId: "project-id" } });
      expect(file?.data).toEqual(Buffer.from([1, 2]));
    });
  });
});

type ProjectDbParam = ConstructorParameters<typeof PrismaProjectRepository>[0];

function makeDb(project: Record<string, unknown>, extra: Record<string, unknown> = {}): ProjectDbParam {
  return {
    project: {
      create: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      ...project,
    },
    projectStudent: { count: vi.fn() },
    projectFile: { findFirst: vi.fn() },
    $transaction: vi.fn(),
    ...extra,
  } as unknown as ProjectDbParam;
}
