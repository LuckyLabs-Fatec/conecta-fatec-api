import { Request, Response } from "express";

import { ProposalFile, ProposalFileContent, ProposalFileUpload } from "@/domain/models/ProposalFile";
import { ProposalFileActor } from "@/domain/usecases/proposal/ProposalFiles";
import { getAuthenticatedUser } from "@/presentation/http/AuthenticatedRequest";
import { normalizeFileName } from "@/presentation/controllers/ProjectCompletionController";
import { HttpErrorMapper } from "@/presentation/mappers/HttpErrorMapper";

type UploadedFile = {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
};

export type ProposalFilesContract = {
  upload(proposalId: string, actor: ProposalFileActor, files: ProposalFileUpload[]): Promise<ProposalFile[]>;
  list(proposalId: string, actor: ProposalFileActor): Promise<ProposalFile[]>;
  download(proposalId: string, fileId: string, actor: ProposalFileActor): Promise<ProposalFileContent>;
};

const serializeFile = (file: ProposalFile) => ({
  id: file.id,
  fileName: file.fileName,
  mimeType: file.mimeType,
  size: file.size,
  createdAt: file.createdAt,
});

export class ProposalFileController {
  constructor(private readonly proposalFiles: ProposalFilesContract) {}

  async upload(req: Request, res: Response): Promise<void> {
    await this.handle(req, res, async (actor) => {
      const uploaded = ((req as Request & { files?: UploadedFile[] }).files ?? []).map((file) => ({
        fileName: normalizeFileName(file.originalname),
        mimeType: file.mimetype,
        data: file.buffer,
      }));

      const files = await this.proposalFiles.upload(req.params.id as string, actor, uploaded);
      res.status(201).json({ files: files.map(serializeFile) });
    });
  }

  async list(req: Request, res: Response): Promise<void> {
    await this.handle(req, res, async (actor) => {
      const files = await this.proposalFiles.list(req.params.id as string, actor);
      res.status(200).json({ files: files.map(serializeFile) });
    });
  }

  async download(req: Request, res: Response): Promise<void> {
    await this.handle(req, res, async (actor) => {
      const file = await this.proposalFiles.download(req.params.id as string, req.params.fileId as string, actor);
      const disposition = file.mimeType.startsWith("image/") ? "inline" : "attachment";

      res.setHeader("Content-Type", file.mimeType);
      res.setHeader("Content-Length", String(file.data.length));
      res.setHeader("Content-Disposition", `${disposition}; filename*=UTF-8''${encodeURIComponent(file.fileName)}`);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "private, no-store");
      res.status(200).send(file.data);
    });
  }

  private async handle(req: Request, res: Response, action: (actor: ProposalFileActor) => Promise<void>) {
    const actor = getAuthenticatedUser(req);

    if (!actor) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    try {
      await action(actor);
    } catch (error: unknown) {
      res.status(HttpErrorMapper.getStatusCode(error)).json({ message: HttpErrorMapper.getMessage(error) });
    }
  }
}
