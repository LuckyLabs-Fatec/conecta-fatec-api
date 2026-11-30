import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { ProjectFileKind, ProjectFileUpload } from "@/domain/models/ProjectFile";

const MB = 1024 * 1024;

type KindRule = {
  maxCount: number;
  maxSizeBytes: number;
  mimeTypes: readonly string[];
  label: string;
};

/** Upload limits for the project completion evidence (Trello card #65). */
export const PROJECT_FILE_RULES: Record<ProjectFileKind, KindRule> = {
  [ProjectFileKind.PHOTO]: {
    maxCount: 3,
    maxSizeBytes: 5 * MB,
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    label: "foto",
  },
  [ProjectFileKind.REPORT]: {
    maxCount: 1,
    maxSizeBytes: 10 * MB,
    mimeTypes: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    label: "relatório",
  },
};

/** Largest single file accepted by any rule; used to cap the multipart parser. */
export const MAX_PROJECT_FILE_SIZE_BYTES = Math.max(
  ...Object.values(PROJECT_FILE_RULES).map((rule) => rule.maxSizeBytes),
);

const startsWith = (data: Buffer, bytes: number[], offset = 0): boolean =>
  data.length >= offset + bytes.length && bytes.every((byte, index) => data[offset + index] === byte);

/**
 * Checks the file signature so a renamed file cannot pass as another type.
 * DOCX is a ZIP container, so only the ZIP header is checked.
 */
const SIGNATURES: Record<string, (data: Buffer) => boolean> = {
  "image/jpeg": (data) => startsWith(data, [0xff, 0xd8, 0xff]),
  "image/png": (data) => startsWith(data, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  "image/webp": (data) =>
    startsWith(data, [0x52, 0x49, 0x46, 0x46]) && startsWith(data, [0x57, 0x45, 0x42, 0x50], 8),
  "application/pdf": (data) => startsWith(data, [0x25, 0x50, 0x44, 0x46]),
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": (data) =>
    startsWith(data, [0x50, 0x4b, 0x03, 0x04]),
};

/** True when the file content starts with the signature expected for its MIME type. */
export const matchesFileSignature = (mimeType: string, data: Buffer): boolean =>
  SIGNATURES[mimeType]?.(data) ?? false;

const formatMb = (bytes: number): string => `${bytes / MB} MB`;

export function validateProjectFiles(files: ProjectFileUpload[]): void {
  for (const kind of Object.values(ProjectFileKind)) {
    const rule = PROJECT_FILE_RULES[kind];
    const filesOfKind = files.filter((file) => file.kind === kind);

    if (filesOfKind.length > rule.maxCount) {
      throw new InvalidPayloadError(`É permitido enviar no máximo ${rule.maxCount} ${rule.label}(s)`);
    }

    for (const file of filesOfKind) {
      if (!rule.mimeTypes.includes(file.mimeType)) {
        throw new InvalidPayloadError(`Formato inválido para ${rule.label}: ${file.fileName}`);
      }

      if (file.data.length === 0) {
        throw new InvalidPayloadError(`Arquivo vazio: ${file.fileName}`);
      }

      if (file.data.length > rule.maxSizeBytes) {
        throw new InvalidPayloadError(
          `O arquivo ${file.fileName} excede o limite de ${formatMb(rule.maxSizeBytes)}`,
        );
      }

      if (!matchesFileSignature(file.mimeType, file.data)) {
        throw new InvalidPayloadError(`O conteúdo de ${file.fileName} não corresponde ao formato informado`);
      }
    }
  }
}
