-- AlterTable
ALTER TABLE "directory_edit_suggestions" ADD COLUMN IF NOT EXISTS "suggested_mobile" VARCHAR(50),
ADD COLUMN IF NOT EXISTS "suggested_email" VARCHAR(200),
ADD COLUMN IF NOT EXISTS "suggested_office" VARCHAR(255),
ADD COLUMN IF NOT EXISTS "suggested_room_no" VARCHAR(50);

ALTER TABLE "directory_edit_suggestions" ALTER COLUMN "suggested_phone" TYPE VARCHAR(50);
