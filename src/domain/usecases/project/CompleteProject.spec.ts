import { beforeEach, describe, expect, it, vi } from "vitest";

import { CompleteProject, CompleteProjectInput } from "./CompleteProject";

import { ForbiddenError } from "@/domain/errors/ForbiddenError";
import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { ProjectAlreadyCompletedError } from "@/domain/errors/ProjectAlreadyCompletedError";
import { ProjectNotFoundError } from "@/domain/errors/ProjectNotFoundError";
import { Project } from "@/domain/models/Project";
import { ProjectFileKind } from "@/domain/models/ProjectFile";
import { ProjectOutcome, ProjectStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import { ProjectRepository } from "@/domain/repositories/ProjectRepository";

const NOW = new Date("2026-11-29T12:00:00.000Z");
const LONG_TEXT = "Texto com detalhes suficientes para passar na validação.";

const makeProject = (overrides: Partial<Project> = {}): Project => ({
  id: "project-1",
  title: "Horta",
  description: "Horta comunitária",
  status: ProjectStatus.IN_DEVELOPMENT,
  active: true,
  courseId: "course-1",
  proposalId: "proposal-1",
  publishToCommunity: false,
  ...overrides,
});

const makeInput = (overrides: Partial<CompleteProjectInput> = {}): CompleteProjectInput => ({
  projectId: "project-1",
  actor: { userId: "mediator-1", role: UserRole.MEDIATOR },
  completionSummary: `  ${LONG_TEXT}  `,
  technicalDetails: LONG_TEXT,
  outcome: ProjectOutcome.SUCCESS,
  publishToCommunity: true,
  files: [],
  ...overrides,
});

describe("CompleteProject", () => {
  let repository: ProjectRepository;
  let onCompleted: ReturnType<typeof vi.fn<(project: Project) => Promise<void>>>;
  let sut: CompleteProject;

  beforeEach(() => {
    repository = {
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findPaginated: vi.fn(),
      findById: vi.fn().mockResolvedValue(makeProject()),
      findActiveByProposalId: vi.fn().mockResolvedValue(null),
      complete: vi.fn().mockImplementation(async (_id, data) =>
        makeProject({ status: ProjectStatus.COMPLETED, ...data }),
      ),
      isStudentAssigned: vi.fn().mockResolvedValue(false),
      findShowcasePaginated: vi.fn(),
      findFile: vi.fn(),
    };
    onCompleted = vi.fn<(project: Project) => Promise<void>>().mockResolvedValue(undefined);
    sut = new CompleteProject(repository, onCompleted, () => NOW);
  });

  it("completes the project with trimmed texts and notifies", async () => {
    const project = await sut.execute(makeInput());

    expect(repository.complete).toHaveBeenCalledWith("project-1", {
      completionSummary: LONG_TEXT,
      technicalDetails: LONG_TEXT,
      outcome: ProjectOutcome.SUCCESS,
      publishToCommunity: true,
      completedAt: NOW,
      files: [],
    });
    expect(project.status).toBe(ProjectStatus.COMPLETED);
    expect(onCompleted).toHaveBeenCalledWith(project);
  });

  it("allows a student assigned to the project", async () => {
    vi.mocked(repository.isStudentAssigned).mockResolvedValue(true);

    await sut.execute(makeInput({ actor: { userId: "student-1", role: UserRole.STUDENT } }));

    expect(repository.isStudentAssigned).toHaveBeenCalledWith("project-1", "student-1");
    expect(repository.complete).toHaveBeenCalled();
  });

  it("forbids a student who is not on the project", async () => {
    await expect(
      sut.execute(makeInput({ actor: { userId: "student-2", role: UserRole.STUDENT } })),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect(repository.complete).not.toHaveBeenCalled();
  });

  it("forbids society users", async () => {
    await expect(
      sut.execute(makeInput({ actor: { userId: "society-1", role: UserRole.SOCIETY } })),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("requires the closing summary and technical details", async () => {
    await expect(sut.execute(makeInput({ completionSummary: "curto" }))).rejects.toThrow(/resumo da conclusão/);
    await expect(sut.execute(makeInput({ technicalDetails: "   " }))).rejects.toThrow(/detalhes técnicos/);
    expect(repository.findById).not.toHaveBeenCalled();
  });

  it("validates the uploaded files before touching the database", async () => {
    const files = Array.from({ length: 4 }, () => ({
      kind: ProjectFileKind.PHOTO,
      fileName: "a.png",
      mimeType: "image/png",
      data: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    }));

    await expect(sut.execute(makeInput({ files }))).rejects.toBeInstanceOf(InvalidPayloadError);
    expect(repository.findById).not.toHaveBeenCalled();
  });

  it("fails when the project does not exist or was removed", async () => {
    vi.mocked(repository.findById).mockResolvedValueOnce(null);
    await expect(sut.execute(makeInput())).rejects.toBeInstanceOf(ProjectNotFoundError);

    vi.mocked(repository.findById).mockResolvedValueOnce(makeProject({ active: false }));
    await expect(sut.execute(makeInput())).rejects.toBeInstanceOf(ProjectNotFoundError);
  });

  it("does not complete a project twice", async () => {
    vi.mocked(repository.findById).mockResolvedValue(makeProject({ status: ProjectStatus.COMPLETED }));

    await expect(sut.execute(makeInput())).rejects.toBeInstanceOf(ProjectAlreadyCompletedError);
    expect(repository.complete).not.toHaveBeenCalled();
  });
});
