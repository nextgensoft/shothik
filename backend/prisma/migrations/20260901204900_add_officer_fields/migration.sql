-- AlterTable
ALTER TABLE "directory_entries" ADD COLUMN IF NOT EXISTS "mobile" VARCHAR(50),
ADD COLUMN IF NOT EXISTS "email" VARCHAR(200),
ADD COLUMN IF NOT EXISTS "office" VARCHAR(255),
ADD COLUMN IF NOT EXISTS "room_no" VARCHAR(50);

ALTER TABLE "directory_entries" ALTER COLUMN "phone" TYPE VARCHAR(50);

-- DropIndex
DROP INDEX IF EXISTS "directory_entries_upazila_id_department_id_key";
