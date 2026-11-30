import { beforeEach, describe, expect, it, vi } from "vitest";

import { GetProjectFile } from "./GetProjectFile";

import { ProjectNotFoundError } from "@/domain/errors/ProjectNotFoundError";
import { Project } from "@/domain/models/Project";
import { ProjectFileContent, ProjectFileKind } from "@/domain/models/ProjectFile";
import { ProjectStatus } from "@/domain/models/Status";
import { ProjectRepository } from "@/domain/repositories/ProjectRepository";

const file: ProjectFileContent = {
  id: "file-1",
  projectId: "project-1",
  kind: ProjectFileKind.PHOTO,
  fileName: "a.png",
  mimeType: "image/png",
  size: 1,
  createdAt: new Date(),
  data: Buffer.from([1]),
};

const makeProject = (overrides: Partial<Project> = {}): Project => ({
  id: "project-1",
  title: "Horta",
  description: "Horta comunitária",
  status: ProjectStatus.COMPLETED,
  active: true,
  courseId: "course-1",
  proposalId: "proposal-1",
  publishToCommunity: true,
  ...overrides,
});

describe("GetProjectFile", () => {
  let repository: ProjectRepository;
  let sut: GetProjectFile;

  beforeEach(() => {
    repository = {
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findPaginated: vi.fn(),
      findById: vi.fn().mockResolvedValue(makeProject()),
      findActiveByProposalId: vi.fn().mockResolvedValue(null),
      complete: vi.fn(),
      isStudentAssigned: vi.fn(),
      findShowcasePaginated: vi.fn(),
      findFile: vi.fn().mockResolvedValue(file),
    };
    sut = new GetProjectFile(repository);
  });

  it("returns files of published projects publicly", async () => {
    await expect(sut.execute("project-1", "file-1", { publishedOnly: true })).resolves.toBe(file);
  });

  it("hides files of unpublished projects from public access", async () => {
    vi.mocked(repository.findById).mockResolvedValue(makeProject({ publishToCommunity: false }));

    await expect(sut.execute("project-1", "file-1", { publishedOnly: true })).rejects.toBeInstanceOf(
      ProjectNotFoundError,
    );
    expect(repository.findFile).not.toHaveBeenCalled();
  });

  it("returns files of unpublished projects to authenticated users", async () => {
    vi.mocked(repository.findById).mockResolvedValue(makeProject({ publishToCommunity: false }));

    await expect(sut.execute("project-1", "file-1", { publishedOnly: false })).resolves.toBe(file);
  });

  it("fails when the file does not belong to the project", async () => {
    vi.mocked(repository.findFile).mockResolvedValue(null);

    await expect(sut.execute("project-1", "other", { publishedOnly: false })).rejects.toBeInstanceOf(
      ProjectNotFoundError,
    );
  });
});
