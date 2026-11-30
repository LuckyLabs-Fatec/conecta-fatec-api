import { NextFunction, Request, Response } from "express";
import multer, { MulterError } from "multer";

import { PROPOSAL_FILE_RULES } from "@/domain/usecases/proposal/proposalFileRules";

/**
 * Parses the multipart body of POST /proposals/:id/files in memory.
 * Type, count-per-proposal and signature checks run in the ProposalFiles use case.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: PROPOSAL_FILE_RULES.maxSizeBytes,
    files: PROPOSAL_FILE_RULES.maxCount,
    fields: 5,
    fieldSize: 16 * 1024,
  },
}).array("files", PROPOSAL_FILE_RULES.maxCount);

const MULTER_MESSAGES: Partial<Record<MulterError["code"], { status: number; message: string }>> = {
  LIMIT_FILE_SIZE: {
    status: 413,
    message: `Cada arquivo pode ter no máximo ${PROPOSAL_FILE_RULES.maxSizeBytes / (1024 * 1024)} MB`,
  },
  LIMIT_FILE_COUNT: {
    status: 400,
    message: `Envie no máximo ${PROPOSAL_FILE_RULES.maxCount} arquivos`,
  },
  LIMIT_UNEXPECTED_FILE: {
    status: 400,
    message: `Envie no máximo ${PROPOSAL_FILE_RULES.maxCount} arquivos no campo "files"`,
  },
};

export function proposalUpload(req: Request, res: Response, next: NextFunction): void {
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
