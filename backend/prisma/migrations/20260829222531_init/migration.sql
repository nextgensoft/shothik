-- CreateEnum
CREATE TYPE "ReportCategory" AS ENUM ('ROBBERY', 'CHINTAI', 'EDUCATION', 'POLITICAL', 'POLICE', 'OTHER');

-- CreateTable
CREATE TABLE "reports" (
    "id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "category" "ReportCategory" NOT NULL,
    "location" VARCHAR(500) NOT NULL,
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "downvotes" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "reports_category_created_at_idx" ON "reports"("category", "created_at" DESC);

-- CreateIndex
CREATE INDEX "reports_location_idx" ON "reports"("location");

-- CreateIndex
CREATE INDEX "reports_upvotes_idx" ON "reports"("upvotes" DESC);
