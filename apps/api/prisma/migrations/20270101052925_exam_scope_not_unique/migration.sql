-- DropIndex
DROP INDEX "FinalExam_scope_key";

-- CreateIndex
CREATE INDEX "FinalExam_scope_idx" ON "FinalExam"("scope");
