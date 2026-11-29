-- CreateEnum
CREATE TYPE "notification_type" AS ENUM ('PROPOSAL_SUBMITTED', 'PROPOSAL_STATUS_CHANGED', 'PROPOSAL_CONVERTED_TO_PROJECT', 'GENERAL');

-- AlterTable
ALTER TABLE "notifications"
ADD COLUMN "type" "notification_type" NOT NULL DEFAULT 'GENERAL',
ADD COLUMN "title" VARCHAR(255) NOT NULL DEFAULT '',
ADD COLUMN "link" VARCHAR(2048),
ADD COLUMN "read_at" TIMESTAMP(3),
ADD COLUMN "proposal_id" UUID;

-- CreateIndex
CREATE INDEX "notifications_user_id_active_read_at_idx" ON "notifications"("user_id", "active", "read_at");

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_proposal_id_fkey" FOREIGN KEY ("proposal_id") REFERENCES "proposals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
