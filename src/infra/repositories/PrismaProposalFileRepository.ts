import { ProposalFile, ProposalFileContent, ProposalFileUpload } from "@/domain/models/ProposalFile";
import { ProposalFileRepository } from "@/domain/repositories/ProposalFileRepository";
import { getPrismaClient } from "@/infra/database/prisma/client";

type ProposalFileRecord = {
  id: string;
  proposalId: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: Date;
};

type ProposalFileContentRecord = ProposalFileRecord & { data: Uint8Array };

/** Columns returned for file listings; never includes the binary content. */
const FILE_METADATA_SELECT = {
  id: true,
  proposalId: true,
  fileName: true,
  mimeType: true,
  size: true,
  createdAt: true,
} as const;

type PrismaClientLike = {
  proposalFile: {
    create(args: {
      data: {
        proposalId: string;
        fileName: string;
        mimeType: string;
        size: number;
        data: Uint8Array<ArrayBuffer>;
      };
      select: typeof FILE_METADATA_SELECT;
    }): Promise<ProposalFileRecord>;
    findMany(args: {
      where: { proposalId: string };
      select: typeof FILE_METADATA_SELECT;
      orderBy: { createdAt: "asc" };
    }): Promise<ProposalFileRecord[]>;
    count(args: { where: { proposalId: string } }): Promise<number>;
    findFirst(args: { where: { id: string; proposalId: string } }): Promise<ProposalFileContentRecord | null>;
  };
  $transaction<T>(operations: Promise<T>[]): Promise<T[]>;
};

const mapFile = (file: ProposalFileRecord): ProposalFile => ({
  id: file.id,
  proposalId: file.proposalId,
  fileName: file.fileName,
  mimeType: file.mimeType,
  size: file.size,
  createdAt: file.createdAt,
});

export class PrismaProposalFileRepository implements ProposalFileRepository {
  constructor(
    private readonly db: PrismaClientLike = getPrismaClient() as unknown as PrismaClientLike,
  ) {}

  async addFiles(proposalId: string, files: ProposalFileUpload[]): Promise<ProposalFile[]> {
    const created = await this.db.$transaction(
      files.map((file) =>
        this.db.proposalFile.create({
          data: {
            proposalId,
            fileName: file.fileName,
            mimeType: file.mimeType,
            size: file.data.length,
            data: new Uint8Array(file.data),
          },
          select: FILE_METADATA_SELECT,
        }),
      ),
    );

    return created.map(mapFile);
  }

  async listByProposal(proposalId: string): Promise<ProposalFile[]> {
    const files = await this.db.proposalFile.findMany({
      where: { proposalId },
      select: FILE_METADATA_SELECT,
      orderBy: { createdAt: "asc" },
    });

    return files.map(mapFile);
  }

  countByProposal(proposalId: string): Promise<number> {
    return this.db.proposalFile.count({ where: { proposalId } });
  }

  async findFile(proposalId: string, fileId: string): Promise<ProposalFileContent | null> {
    const file = await this.db.proposalFile.findFirst({ where: { id: fileId, proposalId } });

    if (!file) {
      return null;
    }

    return { ...mapFile(file), data: Buffer.from(file.data) };
  }
}
