-- Persist the latest mediator feedback so the author can read it later.
ALTER TABLE "proposals" ADD COLUMN "mediator_notes" TEXT;
ALTER TABLE "proposals" ADD COLUMN "reviewed_at" TIMESTAMP(3);

-- Speeds up "does this proposal already have a project?" lookups.
CREATE INDEX "projects_proposal_id_idx" ON "projects"("proposal_id");
