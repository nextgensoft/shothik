/*
  Warnings:

  - You are about to drop the column `category` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `reports` table. All the data in the column will be lost.
  - Added the required column `complaint_type_id` to the `reports` table without a default value. This is not possible if the table is not empty.
  - Added the required column `department_id` to the `reports` table without a default value. This is not possible if the table is not empty.
  - Added the required column `upazila_id` to the `reports` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'VERIFIED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "SuggestionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- DropIndex
DROP INDEX "reports_category_created_at_idx";

-- DropIndex
DROP INDEX "reports_location_idx";

-- DropIndex
DROP INDEX "reports_upvotes_idx";

-- AlterTable
ALTER TABLE "reports" DROP COLUMN "category",
DROP COLUMN "location",
DROP COLUMN "title",
ADD COLUMN     "complaint_type_id" UUID NOT NULL,
ADD COLUMN     "department_id" UUID NOT NULL,
ADD COLUMN     "status" "ReportStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "upazila_id" UUID NOT NULL;

-- DropEnum
DROP TYPE "ReportCategory";

-- CreateTable
CREATE TABLE "divisions" (
    "id" UUID NOT NULL,
    "name_en" VARCHAR(100) NOT NULL,
    "name_bn" VARCHAR(100) NOT NULL,

    CONSTRAINT "divisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "districts" (
    "id" UUID NOT NULL,
    "name_en" VARCHAR(100) NOT NULL,
    "name_bn" VARCHAR(100) NOT NULL,
    "division_id" UUID NOT NULL,

    CONSTRAINT "districts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "upazilas" (
    "id" UUID NOT NULL,
    "name_en" VARCHAR(100) NOT NULL,
    "name_bn" VARCHAR(100) NOT NULL,
    "district_id" UUID NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,

    CONSTRAINT "upazilas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" UUID NOT NULL,
    "name_en" VARCHAR(200) NOT NULL,
    "name_bn" VARCHAR(200) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "complaint_types" (
    "id" UUID NOT NULL,
    "name_en" VARCHAR(300) NOT NULL,
    "name_bn" VARCHAR(300) NOT NULL,
    "is_universal" BOOLEAN NOT NULL DEFAULT false,
    "department_id" UUID,

    CONSTRAINT "complaint_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "directory_entries" (
    "id" UUID NOT NULL,
    "upazila_id" UUID NOT NULL,
    "department_id" UUID NOT NULL,
    "officer_name" VARCHAR(200) NOT NULL,
    "officer_title" VARCHAR(200) NOT NULL,
    "phone" VARCHAR(20),
    "address" TEXT,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "last_verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "directory_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "directory_edit_suggestions" (
    "id" UUID NOT NULL,
    "entry_id" UUID NOT NULL,
    "suggested_name" VARCHAR(200),
    "suggested_title" VARCHAR(200),
    "suggested_phone" VARCHAR(20),
    "suggested_address" TEXT,
    "reason" TEXT,
    "status" "SuggestionStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "directory_edit_suggestions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "divisions_name_en_key" ON "divisions"("name_en");

-- CreateIndex
CREATE UNIQUE INDEX "divisions_name_bn_key" ON "divisions"("name_bn");

-- CreateIndex
CREATE INDEX "districts_division_id_idx" ON "districts"("division_id");

-- CreateIndex
CREATE UNIQUE INDEX "districts_name_en_division_id_key" ON "districts"("name_en", "division_id");

-- CreateIndex
CREATE INDEX "upazilas_district_id_idx" ON "upazilas"("district_id");

-- CreateIndex
CREATE UNIQUE INDEX "upazilas_name_en_district_id_key" ON "upazilas"("name_en", "district_id");

-- CreateIndex
CREATE UNIQUE INDEX "departments_name_en_key" ON "departments"("name_en");

-- CreateIndex
CREATE UNIQUE INDEX "departments_name_bn_key" ON "departments"("name_bn");

-- CreateIndex
CREATE UNIQUE INDEX "departments_slug_key" ON "departments"("slug");

-- CreateIndex
CREATE INDEX "complaint_types_department_id_idx" ON "complaint_types"("department_id");

-- CreateIndex
CREATE INDEX "complaint_types_is_universal_idx" ON "complaint_types"("is_universal");

-- CreateIndex
CREATE INDEX "directory_entries_upazila_id_idx" ON "directory_entries"("upazila_id");

-- CreateIndex
CREATE INDEX "directory_entries_department_id_idx" ON "directory_entries"("department_id");

-- CreateIndex
CREATE UNIQUE INDEX "directory_entries_upazila_id_department_id_key" ON "directory_entries"("upazila_id", "department_id");

-- CreateIndex
CREATE INDEX "directory_edit_suggestions_entry_id_idx" ON "directory_edit_suggestions"("entry_id");

-- CreateIndex
CREATE INDEX "directory_edit_suggestions_status_idx" ON "directory_edit_suggestions"("status");

-- CreateIndex
CREATE INDEX "reports_upazila_id_idx" ON "reports"("upazila_id");

-- CreateIndex
CREATE INDEX "reports_department_id_idx" ON "reports"("department_id");

-- CreateIndex
CREATE INDEX "reports_complaint_type_id_idx" ON "reports"("complaint_type_id");

-- CreateIndex
CREATE INDEX "reports_status_idx" ON "reports"("status");

-- CreateIndex
CREATE INDEX "reports_created_at_idx" ON "reports"("created_at" DESC);

-- CreateIndex
CREATE INDEX "reports_upazila_id_department_id_idx" ON "reports"("upazila_id", "department_id");

-- AddForeignKey
ALTER TABLE "districts" ADD CONSTRAINT "districts_division_id_fkey" FOREIGN KEY ("division_id") REFERENCES "divisions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "upazilas" ADD CONSTRAINT "upazilas_district_id_fkey" FOREIGN KEY ("district_id") REFERENCES "districts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "complaint_types" ADD CONSTRAINT "complaint_types_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_upazila_id_fkey" FOREIGN KEY ("upazila_id") REFERENCES "upazilas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_complaint_type_id_fkey" FOREIGN KEY ("complaint_type_id") REFERENCES "complaint_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "directory_entries" ADD CONSTRAINT "directory_entries_upazila_id_fkey" FOREIGN KEY ("upazila_id") REFERENCES "upazilas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "directory_entries" ADD CONSTRAINT "directory_entries_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "directory_edit_suggestions" ADD CONSTRAINT "directory_edit_suggestions_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "directory_entries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
