-- Department heads now live only in "department_heads" (every access check reads it).
-- Copy the heads that were set through the old "departments.head_id" column.
INSERT INTO "department_heads" ("id", "user_id", "department_id", "created_at")
SELECT gen_random_uuid(), d."head_id", d."id", now()
FROM "departments" d
WHERE d."head_id" IS NOT NULL AND d."deleted_at" IS NULL
ON CONFLICT ("user_id", "department_id") DO NOTHING;
