CREATE TYPE "public"."action_type" AS ENUM('api_call', 'db_read', 'db_write', 'db_delete', 'file_read', 'file_write', 'network_request', 'data_export', 'financial_transaction', 'model_inference', 'tool_call', 'other');--> statement-breakpoint
CREATE TYPE "public"."agent_status" AS ENUM('pending', 'active', 'suspended', 'decommissioned');--> statement-breakpoint
CREATE TYPE "public"."approval_status" AS ENUM('pending', 'approved', 'rejected', 'escalated', 'auto_rejected');--> statement-breakpoint
CREATE TYPE "public"."audit_event_type" AS ENUM('action_submitted', 'policy_evaluated', 'action_approved', 'action_rejected', 'action_blocked', 'anomaly_detected', 'credential_issued', 'credential_rotated', 'credential_revoked', 'agent_registered', 'agent_decommissioned', 'sandbox_provisioned', 'sandbox_torn_down', 'policy_created', 'policy_activated', 'policy_updated');--> statement-breakpoint
CREATE TYPE "public"."credential_status" AS ENUM('active', 'expired', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."outcome" AS ENUM('allowed', 'blocked', 'pending');--> statement-breakpoint
CREATE TYPE "public"."policy_scope" AS ENUM('global', 'agent_class', 'agent');--> statement-breakpoint
CREATE TYPE "public"."policy_status" AS ENUM('draft', 'active', 'archived');--> statement-breakpoint
CREATE TYPE "public"."risk_level" AS ENUM('low', 'medium', 'high', 'critical');--> statement-breakpoint
CREATE TYPE "public"."sandbox_backend" AS ENUM('e2b', 'firecracker', 'gvisor', 'kata', 'daytona', 'fargate', 'cloud_run');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('admin', 'ciso', 'compliance_officer', 'security_engineer', 'platform_engineer', 'developer', 'supervisor');--> statement-breakpoint
CREATE TABLE "actions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_id" uuid NOT NULL,
	"action_type" "action_type" NOT NULL,
	"action_details" jsonb,
	"risk_level" "risk_level" NOT NULL,
	"risk_score" integer,
	"outcome" "outcome" DEFAULT 'pending' NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_classes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"default_sandbox_config_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agent_classes_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "agent_credentials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_id" uuid NOT NULL,
	"public_key" text NOT NULL,
	"supervisor_signature" text,
	"status" "credential_status" DEFAULT 'active' NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"purpose" text NOT NULL,
	"status" "agent_status" DEFAULT 'pending' NOT NULL,
	"permitted_action_categories" "action_type"[] DEFAULT '{}' NOT NULL,
	"supervisor_id" uuid NOT NULL,
	"class_id" uuid,
	"sandbox_config_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "approvals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"action_id" uuid NOT NULL,
	"supervisor_id" uuid NOT NULL,
	"status" "approval_status" DEFAULT 'pending' NOT NULL,
	"decision" "approval_status",
	"reason" text,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_id" uuid,
	"action_id" uuid,
	"event_type" "audit_event_type" NOT NULL,
	"payload" jsonb NOT NULL,
	"previous_hash" varchar(128) NOT NULL,
	"current_hash" varchar(128) NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "escalations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"approval_id" uuid NOT NULL,
	"escalated_to_supervisor_id" uuid NOT NULL,
	"reason" text,
	"escalated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "policies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"rules" jsonb NOT NULL,
	"scope" "policy_scope" DEFAULT 'global' NOT NULL,
	"status" "policy_status" DEFAULT 'draft' NOT NULL,
	"agent_class_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "policy_evaluations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"action_id" uuid NOT NULL,
	"policy_id" uuid NOT NULL,
	"policy_version" integer NOT NULL,
	"result" "outcome" NOT NULL,
	"matched_rules" jsonb DEFAULT '[]'::jsonb,
	"evaluation_latency_ms" integer,
	"evaluated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reasoning_traces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"action_id" uuid NOT NULL,
	"prompt" text,
	"model_response" text,
	"tool_calls" jsonb DEFAULT '[]'::jsonb,
	"intermediate_outputs" jsonb DEFAULT '[]'::jsonb,
	"final_action" text,
	"model_provider" varchar(100),
	"model_version" varchar(100),
	"is_hallucination_cascade" boolean DEFAULT false,
	"cascade_point_index" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sandbox_configs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"backend_type" "sandbox_backend" DEFAULT 'e2b' NOT NULL,
	"region" varchar(100),
	"cpu_limit" integer,
	"memory_limit" integer,
	"timeout_seconds" integer DEFAULT 300,
	"egress_allowlist" text[] DEFAULT '{}' NOT NULL,
	"filesystem_volumes" text[] DEFAULT '{}' NOT NULL,
	"snapshot_enabled" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "supervisor_acknowledgments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"supervisor_id" uuid NOT NULL,
	"agent_id" uuid NOT NULL,
	"acknowledged_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"sso_provider" varchar(100),
	"role" "user_role" DEFAULT 'supervisor' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "actions" ADD CONSTRAINT "actions_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_classes" ADD CONSTRAINT "agent_classes_default_sandbox_config_id_sandbox_configs_id_fk" FOREIGN KEY ("default_sandbox_config_id") REFERENCES "public"."sandbox_configs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_credentials" ADD CONSTRAINT "agent_credentials_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_supervisor_id_users_id_fk" FOREIGN KEY ("supervisor_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_class_id_agent_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."agent_classes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_sandbox_config_id_sandbox_configs_id_fk" FOREIGN KEY ("sandbox_config_id") REFERENCES "public"."sandbox_configs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approvals" ADD CONSTRAINT "approvals_action_id_actions_id_fk" FOREIGN KEY ("action_id") REFERENCES "public"."actions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "approvals" ADD CONSTRAINT "approvals_supervisor_id_users_id_fk" FOREIGN KEY ("supervisor_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_action_id_actions_id_fk" FOREIGN KEY ("action_id") REFERENCES "public"."actions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escalations" ADD CONSTRAINT "escalations_approval_id_approvals_id_fk" FOREIGN KEY ("approval_id") REFERENCES "public"."approvals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escalations" ADD CONSTRAINT "escalations_escalated_to_supervisor_id_users_id_fk" FOREIGN KEY ("escalated_to_supervisor_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policies" ADD CONSTRAINT "policies_agent_class_id_agent_classes_id_fk" FOREIGN KEY ("agent_class_id") REFERENCES "public"."agent_classes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_evaluations" ADD CONSTRAINT "policy_evaluations_action_id_actions_id_fk" FOREIGN KEY ("action_id") REFERENCES "public"."actions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "policy_evaluations" ADD CONSTRAINT "policy_evaluations_policy_id_policies_id_fk" FOREIGN KEY ("policy_id") REFERENCES "public"."policies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reasoning_traces" ADD CONSTRAINT "reasoning_traces_action_id_actions_id_fk" FOREIGN KEY ("action_id") REFERENCES "public"."actions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_acknowledgments" ADD CONSTRAINT "supervisor_acknowledgments_supervisor_id_users_id_fk" FOREIGN KEY ("supervisor_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_acknowledgments" ADD CONSTRAINT "supervisor_acknowledgments_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_actions_agent_timestamp" ON "actions" USING btree ("agent_id","timestamp");--> statement-breakpoint
CREATE INDEX "idx_actions_outcome_risk" ON "actions" USING btree ("outcome","risk_level");--> statement-breakpoint
CREATE INDEX "idx_actions_type_timestamp" ON "actions" USING btree ("action_type","timestamp");--> statement-breakpoint
CREATE INDEX "idx_agent_credentials_agent_status" ON "agent_credentials" USING btree ("agent_id","status");--> statement-breakpoint
CREATE INDEX "idx_agent_credentials_expires" ON "agent_credentials" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "idx_agents_supervisor" ON "agents" USING btree ("supervisor_id");--> statement-breakpoint
CREATE INDEX "idx_agents_class" ON "agents" USING btree ("class_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_approvals_action" ON "approvals" USING btree ("action_id");--> statement-breakpoint
CREATE INDEX "idx_approvals_supervisor_status" ON "approvals" USING btree ("supervisor_id","status");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_agent_timestamp" ON "audit_logs" USING btree ("agent_id","timestamp");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_event_timestamp" ON "audit_logs" USING btree ("event_type","timestamp");--> statement-breakpoint
CREATE INDEX "idx_escalations_approval" ON "escalations" USING btree ("approval_id");--> statement-breakpoint
CREATE INDEX "idx_policies_scope_status" ON "policies" USING btree ("scope","status");--> statement-breakpoint
CREATE INDEX "idx_policy_evaluations_action" ON "policy_evaluations" USING btree ("action_id");--> statement-breakpoint
CREATE INDEX "idx_policy_evaluations_policy" ON "policy_evaluations" USING btree ("policy_id","action_id");--> statement-breakpoint
CREATE INDEX "idx_reasoning_traces_action" ON "reasoning_traces" USING btree ("action_id");