-- AlterEnum
ALTER TYPE "notification_type" ADD VALUE 'PROJECT_COMPLETED';

-- CreateEnum
CREATE TYPE "project_outcome" AS ENUM ('SUCCESS', 'UNSUCCESSFUL');

-- CreateEnum
CREATE TYPE "project_file_kind" AS ENUM ('PHOTO', 'REPORT');

-- AlterTable
ALTER TABLE "projects"
ADD COLUMN "completion_summary" TEXT,
ADD COLUMN "technical_details" TEXT,
ADD COLUMN "outcome" "project_outcome",
ADD COLUMN "publish_to_community" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "completed_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "project_files" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "kind" "project_file_kind" NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_files_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_files_project_id_idx" ON "project_files"("project_id");

-- AddForeignKey
ALTER TABLE "project_files" ADD CONSTRAINT "project_files_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
