import { Request, Response } from "express";

import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { Project, ShowcaseProject } from "@/domain/models/Project";
import { ProjectFileContent, ProjectFileKind, ProjectFileUpload } from "@/domain/models/ProjectFile";
import { isProjectOutcome } from "@/domain/models/Status";
import { Paginated } from "@/domain/repositories/Pagination";
import { CompleteProjectInput } from "@/domain/usecases/project/CompleteProject";
import { GetProjectFileOptions } from "@/domain/usecases/project/GetProjectFile";
import { parsePaginationQuery, requireFields } from "@/presentation/controllers/ControllerHelpers";
import { getAuthenticatedUser } from "@/presentation/http/AuthenticatedRequest";
import { HttpErrorMapper } from "@/presentation/mappers/HttpErrorMapper";

/** Multipart field names accepted by POST /projects/:id/complete. */
export const COMPLETION_FILE_FIELDS = {
  photos: ProjectFileKind.PHOTO,
  report: ProjectFileKind.REPORT,
} as const;

type UploadedFile = {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
};

type UploadedFiles = Partial<Record<keyof typeof COMPLETION_FILE_FIELDS, UploadedFile[]>>;

type CompleteProjectContract = {
  execute(input: CompleteProjectInput): Promise<Project>;
};

type ListShowcaseContract = {
  execute(params: { page: number; limit: number }): Promise<Paginated<ShowcaseProject>>;
};

type GetProjectFileContract = {
  execute(projectId: string, fileId: string, options: GetProjectFileOptions): Promise<ProjectFileContent>;
};

const MAX_FILE_NAME_LENGTH = 255;

/** Multer decodes multipart file names as latin1; restore UTF-8 accents. */
export function normalizeFileName(name: string): string {
  const decoded = Buffer.from(name, "latin1").toString("utf8");
  const safe = decoded.replace(/[\\/\r\n"]/g, "_").trim() || "arquivo";

  return safe.slice(-MAX_FILE_NAME_LENGTH);
}

function parseBoolean(value: unknown, field: string): boolean {
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;

  throw new InvalidPayloadError(`${field} must be true or false`);
}

function toUploads(files: UploadedFiles | undefined): ProjectFileUpload[] {
  if (!files) return [];

  return (Object.keys(COMPLETION_FILE_FIELDS) as Array<keyof typeof COMPLETION_FILE_FIELDS>).flatMap((field) =>
    (files[field] ?? []).map((file) => ({
      kind: COMPLETION_FILE_FIELDS[field],
      fileName: normalizeFileName(file.originalname),
      mimeType: file.mimetype,
      data: file.buffer,
    })),
  );
}

export class ProjectCompletionController {
  constructor(
    private readonly completeProject: CompleteProjectContract,
    private readonly listShowcase: ListShowcaseContract,
    private readonly getProjectFile: GetProjectFileContract,
  ) {}

  async complete(req: Request, res: Response): Promise<void> {
    try {
      const actor = getAuthenticatedUser(req);

      if (!actor) {
        res.status(401).json({ message: "Authentication required" });
        return;
      }

      const { completionSummary, technicalDetails, outcome, publishToCommunity } = req.body ?? {};

      requireFields({ completionSummary, technicalDetails, outcome, publishToCommunity });

      if (!isProjectOutcome(outcome)) {
        throw new InvalidPayloadError("Invalid project outcome");
      }

      const project = await this.completeProject.execute({
        projectId: req.params.id as string,
        actor,
        completionSummary: String(completionSummary),
        technicalDetails: String(technicalDetails),
        outcome,
        publishToCommunity: parseBoolean(publishToCommunity, "publishToCommunity"),
        files: toUploads((req as Request & { files?: UploadedFiles }).files),
      });

      res.status(200).json(project);
    } catch (error: unknown) {
      res.status(HttpErrorMapper.getStatusCode(error)).json({
        message: HttpErrorMapper.getMessage(error),
      });
    }
  }

  async showcase(req: Request, res: Response): Promise<void> {
    try {
      const projects = await this.listShowcase.execute(parsePaginationQuery(req.query));
      res.status(200).json(projects);
    } catch (error: unknown) {
      res.status(HttpErrorMapper.getStatusCode(error)).json({
        message: HttpErrorMapper.getMessage(error),
      });
    }
  }

  async downloadFile(req: Request, res: Response, options: GetProjectFileOptions): Promise<void> {
    try {
      const file = await this.getProjectFile.execute(req.params.id as string, req.params.fileId as string, options);
      const disposition = file.kind === ProjectFileKind.PHOTO ? "inline" : "attachment";

      res.setHeader("Content-Type", file.mimeType);
      res.setHeader("Content-Length", String(file.data.length));
      res.setHeader("Content-Disposition", `${disposition}; filename*=UTF-8''${encodeURIComponent(file.fileName)}`);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", options.publishedOnly ? "public, max-age=3600" : "private, no-store");
      res.status(200).send(file.data);
    } catch (error: unknown) {
      res.status(HttpErrorMapper.getStatusCode(error)).json({
        message: HttpErrorMapper.getMessage(error),
      });
    }
  }
}
