export enum ProjectFileKind {
  PHOTO = "PHOTO",
  REPORT = "REPORT",
}

/** File metadata; the binary content is only loaded on download. */
export interface ProjectFile {
  id: string;
  projectId: string;
  kind: ProjectFileKind;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: Date;
}

export interface ProjectFileContent extends ProjectFile {
  data: Buffer;
}

export type ProjectFileUpload = {
  kind: ProjectFileKind;
  fileName: string;
  mimeType: string;
  data: Buffer;
};
