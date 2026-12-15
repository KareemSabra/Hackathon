CREATE TYPE "public"."sla_clock_outcome" AS ENUM('open', 'met', 'breached', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."sla_stage" AS ENUM('hod_decision', 'tech_review', 'assessment', 'delivery');--> statement-breakpoint
CREATE TABLE "request_sla_clocks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"request_id" uuid NOT NULL,
	"stage" "sla_stage" NOT NULL,
	"attempt" integer DEFAULT 1 NOT NULL,
	"started_at" timestamp (0) with time zone NOT NULL,
	"ended_at" timestamp (0) with time zone,
	"paused_at" timestamp (0) with time zone,
	"paused_minutes" integer DEFAULT 0 NOT NULL,
	"target_minutes" integer NOT NULL,
	"risk_at" timestamp (0) with time zone NOT NULL,
	"due_at" timestamp (0) with time zone NOT NULL,
	"elapsed_minutes" integer,
	"outcome" "sla_clock_outcome" DEFAULT 'open' NOT NULL,
	"warned_at" timestamp (0) with time zone,
	"breach_notified_at" timestamp (0) with time zone,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "sla_holidays" (
	"id" uuid PRIMARY KEY NOT NULL,
	"day" date NOT NULL,
	"name" varchar NOT NULL,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone,
	CONSTRAINT "sla_holidays_day_unique" UNIQUE("day")
);
--> statement-breakpoint
CREATE TABLE "sla_settings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"time_zone" varchar DEFAULT 'Africa/Cairo' NOT NULL,
	"work_days" integer[] DEFAULT '{7,1,2,3,4}' NOT NULL,
	"work_start_minute" integer DEFAULT 540 NOT NULL,
	"work_end_minute" integer DEFAULT 1020 NOT NULL,
	"at_risk_percent" integer DEFAULT 75 NOT NULL,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone
);
--> statement-breakpoint
CREATE TABLE "sla_targets" (
	"id" uuid PRIMARY KEY NOT NULL,
	"stage" "sla_stage" NOT NULL,
	"business_impact" "business_impact" NOT NULL,
	"target_minutes" integer NOT NULL,
	"created_at" timestamp (0) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (0) with time zone,
	"deleted_at" timestamp (0) with time zone,
	CONSTRAINT "sla_targets_stage_impact_unique" UNIQUE("stage","business_impact")
);
--> statement-breakpoint
ALTER TABLE "request_sla_clocks" ADD CONSTRAINT "request_sla_clocks_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "request_sla_clocks_request_stage_idx" ON "request_sla_clocks" USING btree ("request_id","stage");--> statement-breakpoint
CREATE INDEX "request_sla_clocks_open_idx" ON "request_sla_clocks" USING btree ("outcome","due_at");