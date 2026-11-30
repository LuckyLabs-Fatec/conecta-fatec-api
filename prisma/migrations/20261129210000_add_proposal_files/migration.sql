-- CreateTable
CREATE TABLE "proposal_files" (
    "id" UUID NOT NULL,
    "proposal_id" UUID NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "proposal_files_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "proposal_files_proposal_id_idx" ON "proposal_files"("proposal_id");

-- AddForeignKey
ALTER TABLE "proposal_files" ADD CONSTRAINT "proposal_files_proposal_id_fkey" FOREIGN KEY ("proposal_id") REFERENCES "proposals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
