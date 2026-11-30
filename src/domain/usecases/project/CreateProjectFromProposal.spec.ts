import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConflictError } from "@/domain/errors/ConflictError";
import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { ProposalNotFoundError } from "@/domain/errors/ProposalNotFoundError";
import { Project } from "@/domain/models/Project";
import { Proposal } from "@/domain/models/Proposal";
import { ProjectStatus, ProposalStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import {
  CreateProjectFromProposal,
  PROJECT_TITLE_MAX_LENGTH,
} from "@/domain/usecases/project/CreateProjectFromProposal";

const makeProposal = (overrides: Partial<Proposal> = {}): Proposal => ({
  id: "proposal-id",
  title: "Horta comunitária",
  description: "Uma horta para o bairro",
  submissionDate: new Date("2026-11-01"),
  status: ProposalStatus.APPROVED,
  attachments: Buffer.from(""),
  optionalContactPhoneIsWhats: false,
  active: true,
  user: { id: "author-id", email: "autor@example.com", role: UserRole.SOCIETY },
  ...overrides,
});

const makeProject = (overrides: Partial<Project> = {}): Project => ({
  id: "project-id",
  title: "Horta comunitária",
  description: "Uma horta para o bairro",
  status: ProjectStatus.PENDING,
  active: true,
  courseId: "course-id",
  proposalId: "proposal-id",
  publishToCommunity: false,
  ...overrides,
});

describe("CreateProjectFromProposal", () => {
  const projectRepository = {
    create: vi.fn(),
    findActiveByProposalId: vi.fn(),
  };
  const proposalRepository = { findById: vi.fn() };
  const notifier = { proposalConvertedToProject: vi.fn() };
  const useCase = new CreateProjectFromProposal(projectRepository, proposalRepository, notifier);

  beforeEach(() => {
    vi.resetAllMocks();
    proposalRepository.findById.mockResolvedValue(makeProposal());
    projectRepository.findActiveByProposalId.mockResolvedValue(null);
    projectRepository.create.mockImplementation(async (data: Partial<Project>) => makeProject(data));
  });

  it("creates a PENDING project using the proposal texts by default", async () => {
    const project = await useCase.execute({ proposalId: "proposal-id", courseId: "course-id" });

    expect(projectRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Horta comunitária",
        description: "Uma horta para o bairro",
        status: ProjectStatus.PENDING,
        courseId: "course-id",
        proposalId: "proposal-id",
      }),
    );
    expect(notifier.proposalConvertedToProject).toHaveBeenCalledWith(expect.anything(), project);
  });

  it("truncates long proposal titles to the column size", async () => {
    proposalRepository.findById.mockResolvedValue(makeProposal({ title: "x".repeat(150) }));

    await useCase.execute({ proposalId: "proposal-id", courseId: "course-id" });

    expect(projectRepository.create.mock.calls[0][0].title).toHaveLength(PROJECT_TITLE_MAX_LENGTH);
  });

  it("fails when the proposal does not exist", async () => {
    proposalRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute({ proposalId: "x", courseId: "c" })).rejects.toBeInstanceOf(
      ProposalNotFoundError,
    );
  });

  it("fails when the proposal is not approved", async () => {
    proposalRepository.findById.mockResolvedValue(makeProposal({ status: ProposalStatus.IN_REVIEW }));

    await expect(useCase.execute({ proposalId: "proposal-id", courseId: "c" })).rejects.toBeInstanceOf(
      InvalidPayloadError,
    );
    expect(projectRepository.create).not.toHaveBeenCalled();
  });

  it("fails when the proposal already has an active project", async () => {
    projectRepository.findActiveByProposalId.mockResolvedValue(makeProject());

    await expect(useCase.execute({ proposalId: "proposal-id", courseId: "c" })).rejects.toBeInstanceOf(
      ConflictError,
    );
    expect(projectRepository.create).not.toHaveBeenCalled();
  });
});
