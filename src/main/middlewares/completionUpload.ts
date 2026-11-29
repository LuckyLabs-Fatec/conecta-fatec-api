import { NextFunction, Request, Response } from "express";
import multer, { MulterError } from "multer";

import { ProjectFileKind } from "@/domain/models/ProjectFile";
import {
  MAX_PROJECT_FILE_SIZE_BYTES,
  PROJECT_FILE_RULES,
} from "@/domain/usecases/project/projectFileRules";

/**
 * Parses the multipart body of POST /projects/:id/complete in memory.
 * The parser caps each file at the largest allowed size; the per-kind limits
 * and signature checks run in the CompleteProject use case.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PROJECT_FILE_SIZE_BYTES,
    files: PROJECT_FILE_RULES[ProjectFileKind.PHOTO].maxCount + PROJECT_FILE_RULES[ProjectFileKind.REPORT].maxCount,
    fields: 10,
    fieldSize: 64 * 1024,
  },
}).fields([
  { name: "photos", maxCount: PROJECT_FILE_RULES[ProjectFileKind.PHOTO].maxCount },
  { name: "report", maxCount: PROJECT_FILE_RULES[ProjectFileKind.REPORT].maxCount },
]);

const MULTER_MESSAGES: Partial<Record<MulterError["code"], { status: number; message: string }>> = {
  LIMIT_FILE_SIZE: {
    status: 413,
    message: `Cada arquivo pode ter no máximo ${MAX_PROJECT_FILE_SIZE_BYTES / (1024 * 1024)} MB`,
  },
  LIMIT_FILE_COUNT: { status: 400, message: "Quantidade de arquivos acima do permitido" },
  LIMIT_UNEXPECTED_FILE: { status: 400, message: "Envie no máximo 3 fotos (photos) e 1 relatório (report)" },
};

export function completionUpload(req: Request, res: Response, next: NextFunction): void {
  upload(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof MulterError) {
      const mapped = MULTER_MESSAGES[error.code] ?? { status: 400, message: error.message };
      res.status(mapped.status).json({ message: mapped.message });
      return;
    }

    res.status(400).json({ message: "Não foi possível processar o envio dos arquivos" });
  });
}
