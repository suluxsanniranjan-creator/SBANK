-- AlterTable
ALTER TABLE "RevisionSession" ADD COLUMN     "questionIds" TEXT[] DEFAULT ARRAY[]::TEXT[];
