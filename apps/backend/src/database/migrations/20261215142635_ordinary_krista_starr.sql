CREATE TYPE "public"."request_comment_kind" AS ENUM('comment', 'feedback');--> statement-breakpoint
CREATE TYPE "public"."business_impact" AS ENUM('critical', 'high', 'medium', 'low');--> statement-breakpoint
CREATE TYPE "public"."request_module" AS ENUM('sales_customers', 'purchasing_suppliers', 'inventory_warehousing', 'logistics_dispatching', 'catalog_master_data', 'worker_app', 'courier_app', 'other');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('pending_hod_approval', 'hod_rejection', 'pending_tech_review', 'under_assessment', 'planned', 'in_progress', 'testing', 'pending_uat', 'ready_for_release', 'released', 'closed', 'declined_deferred');--> statement-breakpoint
CREATE TYPE "public"."request_type" AS ENUM('defect', 'feature');--> statement-breakpoint
ALTER TYPE "public"."attachment_reference_type" ADD VALUE 'request_evidence';--> statement-breakpoint
ALTER TYPE "public"."attachment_reference_type" ADD VALUE 'request_supporting';--> statement-breakpoint
ALTER TYPE "public"."log_reference_type" ADD VALUE 'request';--> statement-breakpoint
ALTER TYPE "public"."log_reference_type" ADD VALUE 'request_comment';--> statement-breakpoint
CREATE SEQUENCE "public"."request_code_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "department_heads" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"department_id" uuid NOT NULL,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone,
	CONSTRAINT "department_heads_user_department_unique" UNIQUE("user_id","department_id")
);
--> statement-breakpoint
CREATE TABLE "request_comments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"request_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"kind" "request_comment_kind" DEFAULT 'comment' NOT NULL,
	"body" text NOT NULL,
	"edited_at" timestamp (0) with time zone,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "requests" (
	"id" uuid PRIMARY KEY NOT NULL,
	"code" varchar,
	"type" "request_type" NOT NULL,
	"status" "request_status" DEFAULT 'pending_hod_approval' NOT NULL,
	"title" varchar,
	"module" "request_module",
	"module_other" varchar,
	"business_impact" "business_impact",
	"related_record_id" varchar,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"requester_id" uuid NOT NULL,
	"department_id" uuid,
	"approving_hod_id" uuid,
	"is_draft" boolean DEFAULT false NOT NULL,
	"is_expedited" boolean DEFAULT false NOT NULL,
	"submitted_at" timestamp (0) with time zone,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone,
	CONSTRAINT "requests_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "request_status_history" (
	"id" uuid PRIMARY KEY NOT NULL,
	"request_id" uuid NOT NULL,
	"from_status" "request_status",
	"to_status" "request_status" NOT NULL,
	"changed_by_id" uuid NOT NULL,
	"reason" text,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
ALTER TABLE "department_heads" ADD CONSTRAINT "department_heads_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "department_heads" ADD CONSTRAINT "department_heads_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_comments" ADD CONSTRAINT "request_comments_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_comments" ADD CONSTRAINT "request_comments_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_requester_id_users_id_fk" FOREIGN KEY ("requester_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_approving_hod_id_users_id_fk" FOREIGN KEY ("approving_hod_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_status_history" ADD CONSTRAINT "request_status_history_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_status_history" ADD CONSTRAINT "request_status_history_changed_by_id_users_id_fk" FOREIGN KEY ("changed_by_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "department_heads_department_id_idx" ON "department_heads" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "request_comments_request_id_idx" ON "request_comments" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "requests_status_idx" ON "requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "requests_type_idx" ON "requests" USING btree ("type");--> statement-breakpoint
CREATE INDEX "requests_requester_id_idx" ON "requests" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX "requests_department_id_idx" ON "requests" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "requests_approving_hod_id_idx" ON "requests" USING btree ("approving_hod_id");--> statement-breakpoint
CREATE INDEX "request_status_history_request_id_idx" ON "request_status_history" USING btree ("request_id");