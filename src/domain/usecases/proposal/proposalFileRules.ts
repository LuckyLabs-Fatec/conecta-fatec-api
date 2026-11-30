import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { ProposalFileUpload } from "@/domain/models/ProposalFile";
import { matchesFileSignature } from "@/domain/usecases/project/projectFileRules";

const MB = 1024 * 1024;

/** Upload limits for the attachments of a community proposal. */
export const PROPOSAL_FILE_RULES = {
  maxCount: 5,
  maxSizeBytes: 10 * MB,
  mimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
} as const;

const formatMb = (bytes: number): string => `${bytes / MB} MB`;

/**
 * Validates new files against the per-proposal limits.
 * `existingCount` is how many files the proposal already has.
 */
export function validateProposalFiles(files: ProposalFileUpload[], existingCount = 0): void {
  if (files.length === 0) {
    throw new InvalidPayloadError("Nenhum arquivo enviado");
  }

  if (existingCount + files.length > PROPOSAL_FILE_RULES.maxCount) {
    throw new InvalidPayloadError(
      `Cada proposta pode ter no máximo ${PROPOSAL_FILE_RULES.maxCount} anexos`,
    );
  }

  for (const file of files) {
    if (!(PROPOSAL_FILE_RULES.mimeTypes as readonly string[]).includes(file.mimeType)) {
      throw new InvalidPayloadError(
        `Formato não permitido: ${file.fileName}. Envie imagens (JPG, PNG, WEBP), PDF ou DOCX`,
      );
    }

    if (file.data.length === 0) {
      throw new InvalidPayloadError(`Arquivo vazio: ${file.fileName}`);
    }

    if (file.data.length > PROPOSAL_FILE_RULES.maxSizeBytes) {
      throw new InvalidPayloadError(
        `O arquivo ${file.fileName} excede o limite de ${formatMb(PROPOSAL_FILE_RULES.maxSizeBytes)}`,
      );
    }

    if (!matchesFileSignature(file.mimeType, file.data)) {
      throw new InvalidPayloadError(`O conteúdo de ${file.fileName} não corresponde ao formato informado`);
    }
  }
}
