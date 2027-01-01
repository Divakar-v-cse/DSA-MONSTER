-- AlterTable
ALTER TABLE "Certificate" ADD COLUMN     "emailAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "emailLastError" TEXT,
ADD COLUMN     "emailStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "emailedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "FinalExam" ADD COLUMN     "archivedAt" TIMESTAMP(3);
