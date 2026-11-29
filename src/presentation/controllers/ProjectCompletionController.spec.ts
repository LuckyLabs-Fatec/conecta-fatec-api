import { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";

import { ProjectCompletionController } from "./ProjectCompletionController";

import { ProjectNotFoundError } from "@/domain/errors/ProjectNotFoundError";
import { ProjectFileKind } from "@/domain/models/ProjectFile";
import { ProjectOutcome } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";

const makeRes = () =>
  ({
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
    send: vi.fn(),
    setHeader: vi.fn(),
  }) as unknown as Response & { setHeader: ReturnType<typeof vi.fn> };

const makeController = (overrides: Partial<Record<"complete" | "showcase" | "file", ReturnType<typeof vi.fn>>> = {}) => {
  const completeProject = { execute: overrides.complete ?? vi.fn().mockResolvedValue({ id: "project-1" }) };
  const listShowcase = { execute: overrides.showcase ?? vi.fn().mockResolvedValue({ items: [] }) };
  const getProjectFile = { execute: overrides.file ?? vi.fn() };

  return {
    controller: new ProjectCompletionController(
      completeProject as never,
      listShowcase as never,
      getProjectFile as never,
    ),
    completeProject,
    listShowcase,
    getProjectFile,
  };
};

const validBody = {
  completionSummary: "summary",
  technicalDetails: "details",
  outcome: ProjectOutcome.SUCCESS,
  publishToCommunity: "true",
};

describe("ProjectCompletionController", () => {
  it("maps the multipart fields and files into the use case input", async () => {
    const { controller, completeProject } = makeController();
    const req = {
      params: { id: "project-1" },
      auth: { userId: "student-1", role: UserRole.STUDENT },
      body: validBody,
      files: {
        photos: [{ originalname: Buffer.from("foto ação.png").toString("latin1"), mimetype: "image/png", buffer: Buffer.from([1]) }],
        report: [{ originalname: "r.pdf", mimetype: "application/pdf", buffer: Buffer.from([2]) }],
      },
    } as unknown as Request;
    const res = makeRes();

    await controller.complete(req, res);

    expect(completeProject.execute).toHaveBeenCalledWith({
      projectId: "project-1",
      actor: { userId: "student-1", role: UserRole.STUDENT },
      completionSummary: "summary",
      technicalDetails: "details",
      outcome: ProjectOutcome.SUCCESS,
      publishToCommunity: true,
      files: [
        { kind: ProjectFileKind.PHOTO, fileName: "foto ação.png", mimeType: "image/png", data: Buffer.from([1]) },
        { kind: ProjectFileKind.REPORT, fileName: "r.pdf", mimeType: "application/pdf", data: Buffer.from([2]) },
      ],
    });
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("rejects missing fields, invalid outcome and invalid booleans", async () => {
    const { controller, completeProject } = makeController();
    const auth = { userId: "u", role: UserRole.MEDIATOR };

    for (const body of [
      { ...validBody, technicalDetails: "" },
      { ...validBody, outcome: "MAYBE" },
      { ...validBody, publishToCommunity: "sim" },
    ]) {
      const res = makeRes();
      await controller.complete({ params: { id: "p" }, auth, body } as unknown as Request, res);
      expect(res.status).toHaveBeenCalledWith(400);
    }

    expect(completeProject.execute).not.toHaveBeenCalled();
  });

  it("requires authentication", async () => {
    const { controller } = makeController();
    const res = makeRes();

    await controller.complete({ params: { id: "p" }, body: validBody } as unknown as Request, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it("streams a file with safe headers", async () => {
    const file = vi.fn().mockResolvedValue({
      kind: ProjectFileKind.REPORT,
      fileName: "relatório final.pdf",
      mimeType: "application/pdf",
      data: Buffer.from([1, 2, 3]),
    });
    const { controller } = makeController({ file });
    const res = makeRes();

    await controller.downloadFile(
      { params: { id: "project-1", fileId: "file-1" } } as unknown as Request,
      res,
      { publishedOnly: true },
    );

    expect(file).toHaveBeenCalledWith("project-1", "file-1", { publishedOnly: true });
    expect(res.setHeader).toHaveBeenCalledWith("Content-Type", "application/pdf");
    expect(res.setHeader).toHaveBeenCalledWith(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${encodeURIComponent("relatório final.pdf")}`,
    );
    expect(res.setHeader).toHaveBeenCalledWith("X-Content-Type-Options", "nosniff");
    expect(res.send).toHaveBeenCalledWith(Buffer.from([1, 2, 3]));
  });

  it("returns 404 when the file is not accessible", async () => {
    const { controller } = makeController({ file: vi.fn().mockRejectedValue(new ProjectNotFoundError()) });
    const res = makeRes();

    await controller.downloadFile({ params: { id: "p", fileId: "f" } } as unknown as Request, res, {
      publishedOnly: true,
    });

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("lists the showcase with pagination", async () => {
    const { controller, listShowcase } = makeController();
    const res = makeRes();

    await controller.showcase({ query: { page: "2", limit: "6" } } as unknown as Request, res);

    expect(listShowcase.execute).toHaveBeenCalledWith({ page: 2, limit: 6 });
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
