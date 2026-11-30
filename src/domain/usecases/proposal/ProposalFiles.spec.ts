import { beforeEach, describe, expect, it, vi } from "vitest";

import { ProposalFiles } from "./ProposalFiles";

import { ForbiddenError } from "@/domain/errors/ForbiddenError";
import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { ProposalNotFoundError } from "@/domain/errors/ProposalNotFoundError";
import { Proposal } from "@/domain/models/Proposal";
import { ProposalFileUpload } from "@/domain/models/ProposalFile";
import { ProposalStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import { ProposalFileRepository } from "@/domain/repositories/ProposalFileRepository";
import { ProposalRepository } from "@/domain/repositories/ProposalRepository";

const PDF = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

const makeProposal = (overrides: Partial<Proposal> = {}): Proposal => ({
  id: "proposal-1",
  title: "Iluminação",
  description: "Rua escura",
  submissionDate: new Date("2026-11-29T12:00:00.000Z"),
  status: ProposalStatus.IN_REVIEW,
  attachments: Buffer.alloc(0),
  optionalContactPhoneIsWhats: false,
  active: true,
  user: { id: "author-1", email: "autor@example.com", role: UserRole.SOCIETY },
  ...overrides,
});

const author = { userId: "author-1", role: UserRole.SOCIETY };
const stranger = { userId: "other-1", role: UserRole.SOCIETY };
const student = { userId: "student-1", role: UserRole.STUDENT };

describe("ProposalFiles", () => {
  let proposalRepository: Pick<ProposalRepository, "findById">;
  let fileRepository: ProposalFileRepository;
  let useCase: ProposalFiles;

  beforeEach(() => {
    proposalRepository = { findById: vi.fn().mockResolvedValue(makeProposal()) };
    fileRepository = {
      addFiles: vi.fn(async (proposalId: string, files: ProposalFileUpload[]) =>
        files.map((file, index) => ({
          id: `file-${index}`,
          proposalId,
          fileName: file.fileName,
          mimeType: file.mimeType,
          size: file.data.length,
          createdAt: new Date(),
        })),
      ),
      listByProposal: vi.fn().mockResolvedValue([]),
      countByProposal: vi.fn().mockResolvedValue(0),
      findFile: vi.fn().mockResolvedValue(null),
    };
    useCase = new ProposalFiles(proposalRepository as ProposalRepository, fileRepository);
  });

  it("stores valid files sent by the author", async () => {
    const files = await useCase.upload("proposal-1", author, [
      { fileName: "foto.png", mimeType: "image/png", data: PNG },
      { fileName: "doc.pdf", mimeType: "application/pdf", data: PDF },
    ]);

    expect(files).toHaveLength(2);
    expect(fileRepository.addFiles).toHaveBeenCalledWith("proposal-1", expect.any(Array));
  });

  it("rejects uploads from someone other than the author", async () => {
    await expect(
      useCase.upload("proposal-1", stranger, [{ fileName: "a.pdf", mimeType: "application/pdf", data: PDF }]),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("enforces the per-proposal file limit including existing files", async () => {
    vi.mocked(fileRepository.countByProposal).mockResolvedValue(4);

    await expect(
      useCase.upload("proposal-1", author, [
        { fileName: "a.pdf", mimeType: "application/pdf", data: PDF },
        { fileName: "b.pdf", mimeType: "application/pdf", data: PDF },
      ]),
    ).rejects.toBeInstanceOf(InvalidPayloadError);
  });

  it("rejects files whose content does not match the declared type", async () => {
    await expect(
      useCase.upload("proposal-1", author, [{ fileName: "fake.pdf", mimeType: "application/pdf", data: PNG }]),
    ).rejects.toBeInstanceOf(InvalidPayloadError);
  });

  it("rejects disallowed formats", async () => {
    await expect(
      useCase.upload("proposal-1", author, [{ fileName: "x.exe", mimeType: "application/x-msdownload", data: PDF }]),
    ).rejects.toBeInstanceOf(InvalidPayloadError);
  });

  it("lets students read attachments but hides them from other community users", async () => {
    await expect(useCase.list("proposal-1", student)).resolves.toEqual([]);
    await expect(useCase.list("proposal-1", stranger)).rejects.toBeInstanceOf(ProposalNotFoundError);
  });

  it("returns 404 for inactive proposals", async () => {
    vi.mocked(proposalRepository.findById).mockResolvedValue(makeProposal({ active: false }));

    await expect(useCase.list("proposal-1", author)).rejects.toBeInstanceOf(ProposalNotFoundError);
  });
});
