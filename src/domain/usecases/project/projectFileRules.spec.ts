import { describe, expect, it } from "vitest";

import { PROJECT_FILE_RULES, validateProjectFiles } from "./projectFileRules";

import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { ProjectFileKind, ProjectFileUpload } from "@/domain/models/ProjectFile";

const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PDF_HEADER = [0x25, 0x50, 0x44, 0x46];
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const photo = (overrides: Partial<ProjectFileUpload> = {}): ProjectFileUpload => ({
  kind: ProjectFileKind.PHOTO,
  fileName: "foto.png",
  mimeType: "image/png",
  data: Buffer.from([...PNG_HEADER, 1, 2, 3]),
  ...overrides,
});

const report = (overrides: Partial<ProjectFileUpload> = {}): ProjectFileUpload => ({
  kind: ProjectFileKind.REPORT,
  fileName: "relatorio.pdf",
  mimeType: "application/pdf",
  data: Buffer.from([...PDF_HEADER, 1]),
  ...overrides,
});

describe("validateProjectFiles", () => {
  it("accepts up to 3 photos and 1 report", () => {
    expect(() => validateProjectFiles([photo(), photo(), photo(), report()])).not.toThrow();
  });

  it("accepts submissions without files", () => {
    expect(() => validateProjectFiles([])).not.toThrow();
  });

  it("accepts JPEG, WEBP and DOCX signatures", () => {
    const webp = Buffer.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

    expect(() =>
      validateProjectFiles([
        photo({ mimeType: "image/jpeg", data: Buffer.from([0xff, 0xd8, 0xff, 0xe0]) }),
        photo({ mimeType: "image/webp", data: webp }),
        report({ mimeType: DOCX_MIME, data: Buffer.from([0x50, 0x4b, 0x03, 0x04]) }),
      ]),
    ).not.toThrow();
  });

  it("rejects more than 3 photos", () => {
    expect(() => validateProjectFiles([photo(), photo(), photo(), photo()])).toThrow(InvalidPayloadError);
  });

  it("rejects more than 1 report", () => {
    expect(() => validateProjectFiles([report(), report()])).toThrow(/no máximo 1/);
  });

  it("rejects a mime type not allowed for the kind", () => {
    expect(() => validateProjectFiles([photo({ mimeType: "application/pdf" })])).toThrow(/Formato inválido/);
  });

  it("rejects files above the size limit", () => {
    const limit = PROJECT_FILE_RULES[ProjectFileKind.PHOTO].maxSizeBytes;
    const data = Buffer.alloc(limit + 1);
    PNG_HEADER.forEach((byte, index) => (data[index] = byte));

    expect(() => validateProjectFiles([photo({ data })])).toThrow(/excede o limite de 5 MB/);
  });

  it("rejects content that does not match the declared format", () => {
    expect(() => validateProjectFiles([photo({ data: Buffer.from("<script>") })])).toThrow(/não corresponde/);
  });

  it("rejects empty files", () => {
    expect(() => validateProjectFiles([report({ data: Buffer.alloc(0) })])).toThrow(/vazio/);
  });
});
