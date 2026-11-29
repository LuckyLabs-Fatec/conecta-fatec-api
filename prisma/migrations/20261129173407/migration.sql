-- AlterTable
ALTER TABLE "proposals" ADD COLUMN     "classification_confidence" DOUBLE PRECISION,
ADD COLUMN     "classification_reason" TEXT,
ADD COLUMN     "classified_at" TIMESTAMP(3),
ADD COLUMN     "suggested_course_id" UUID;

-- AddForeignKey
ALTER TABLE "proposals" ADD CONSTRAINT "proposals_suggested_course_id_fkey" FOREIGN KEY ("suggested_course_id") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
