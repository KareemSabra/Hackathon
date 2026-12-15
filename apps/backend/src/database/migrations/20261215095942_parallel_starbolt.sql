CREATE TYPE "public"."attachment_reference_type" AS ENUM('users', 'avatars');--> statement-breakpoint
CREATE TYPE "public"."log_reference_type" AS ENUM('user', 'role', 'role_permission');--> statement-breakpoint
CREATE TYPE "public"."log_action" AS ENUM('create', 'update', 'delete', 'assign', 'deactivate', 'activate', 'close', 'reopen');--> statement-breakpoint
CREATE TYPE "public"."log_field_type" AS ENUM('text', 'number', 'url', 'boolean', 'date', 'attachment');--> statement-breakpoint
CREATE TYPE "public"."feature" AS ENUM('users', 'attachments', 'logs', 'roles', 'log_fields');--> statement-breakpoint
CREATE TYPE "public"."gender" AS ENUM('male', 'female');--> statement-breakpoint
CREATE TYPE "public"."user_type" AS ENUM('user', 'student');--> statement-breakpoint
CREATE TYPE "public"."verification_code_purpose" AS ENUM('activation', 'forgot_password');--> statement-breakpoint
CREATE TABLE "attachments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"reference_id" uuid,
	"reference_type" "attachment_reference_type",
	"original_file_name" varchar NOT NULL,
	"file_name" varchar NOT NULL,
	"file_type" varchar NOT NULL,
	"file_size" real NOT NULL,
	"file_url" varchar NOT NULL,
	"content_type" varchar NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "log_fields" (
	"id" uuid PRIMARY KEY NOT NULL,
	"reference_id" uuid,
	"reference_type" "log_reference_type",
	"field" jsonb,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"reference_id" uuid,
	"reference_type" "log_reference_type",
	"action" "log_action",
	"field" varchar,
	"field_type" "log_field_type",
	"old_value_id" uuid,
	"new_value_id" uuid,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "permissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar NOT NULL,
	"title" jsonb NOT NULL,
	"is_active" boolean DEFAULT true,
	"feature" "feature" NOT NULL,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"role_id" uuid NOT NULL,
	"permission_id" integer NOT NULL,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"has_full_access" boolean DEFAULT false NOT NULL,
	"can_deactivate" boolean DEFAULT true,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"full_name" varchar NOT NULL,
	"email" varchar NOT NULL,
	"username" varchar,
	"phone" varchar NOT NULL,
	"password" varchar NOT NULL,
	"gender" "gender" NOT NULL,
	"verified_at" timestamp with time zone,
	"is_active" boolean DEFAULT true,
	"role_id" uuid,
	"job_title" varchar,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "verification_codes" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"code" varchar NOT NULL,
	"purpose" "verification_code_purpose" NOT NULL,
	"is_used" boolean DEFAULT false,
	"used_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_old_value_id_log_fields_id_fk" FOREIGN KEY ("old_value_id") REFERENCES "public"."log_fields"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_new_value_id_log_fields_id_fk" FOREIGN KEY ("new_value_id") REFERENCES "public"."log_fields"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."permissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_codes" ADD CONSTRAINT "verification_codes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reference_id_idx" ON "attachments" USING btree ("reference_id");--> statement-breakpoint
CREATE INDEX "reference_type_idx" ON "attachments" USING btree ("reference_type");--> statement-breakpoint
CREATE INDEX "log_fields_reference_id_idx" ON "log_fields" USING btree ("reference_id");--> statement-breakpoint
CREATE INDEX "log_fields_reference_type_idx" ON "log_fields" USING btree ("reference_type");--> statement-breakpoint
CREATE INDEX "logs_reference_id_idx" ON "logs" USING btree ("reference_id");--> statement-breakpoint
CREATE INDEX "logs_reference_type_idx" ON "logs" USING btree ("reference_type");--> statement-breakpoint
CREATE INDEX "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "users_username_idx" ON "users" USING btree ("username");--> statement-breakpoint
CREATE INDEX "users_phone_idx" ON "users" USING btree ("phone");--> statement-breakpoint
CREATE INDEX "users_is_active_idx" ON "users" USING btree ("is_active");