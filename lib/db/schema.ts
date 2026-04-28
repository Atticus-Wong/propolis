import { pgTable, pgEnum, uuid, text, varchar, timestamp, jsonb, boolean, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Enums ──────────────────────────────────────────────────────────────────

export const agentStatusEnum = pgEnum("agent_status", [
  "pending",
  "active",
  "suspended",
  "decommissioned",
]);

export const credentialStatusEnum = pgEnum("credential_status", [
  "active",
  "expired",
  "revoked",
]);

export const sandboxBackendEnum = pgEnum("sandbox_backend", [
  "e2b",
  "firecracker",
  "gvisor",
  "kata",
  "daytona",
  "fargate",
  "cloud_run",
]);

export const policyScopeEnum = pgEnum("policy_scope", [
  "global",
  "agent_class",
  "agent",
]);

export const policyStatusEnum = pgEnum("policy_status", [
  "draft",
  "active",
  "archived",
]);

export const actionTypeEnum = pgEnum("action_type", [
  "api_call",
  "db_read",
  "db_write",
  "db_delete",
  "file_read",
  "file_write",
  "network_request",
  "data_export",
  "financial_transaction",
  "model_inference",
  "tool_call",
  "other",
]);

export const riskLevelEnum = pgEnum("risk_level", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const outcomeEnum = pgEnum("outcome", [
  "allowed",
  "blocked",
  "pending",
]);

export const approvalStatusEnum = pgEnum("approval_status", [
  "pending",
  "approved",
  "rejected",
  "escalated",
  "auto_rejected",
]);

export const auditEventTypeEnum = pgEnum("audit_event_type", [
  "action_submitted",
  "policy_evaluated",
  "action_approved",
  "action_rejected",
  "action_blocked",
  "anomaly_detected",
  "credential_issued",
  "credential_rotated",
  "credential_revoked",
  "agent_registered",
  "agent_decommissioned",
  "sandbox_provisioned",
  "sandbox_torn_down",
  "policy_created",
  "policy_activated",
  "policy_updated",
]);

export const userRoleEnum = pgEnum("user_role", [
  "admin",
  "ciso",
  "compliance_officer",
  "security_engineer",
  "platform_engineer",
  "developer",
  "supervisor",
]);

// ─── Tables ─────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  ssoProvider: varchar("sso_provider", { length: 100 }),
  role: userRoleEnum("role").default("supervisor").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sandboxConfigs = pgTable("sandbox_configs", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  backendType: sandboxBackendEnum("backend_type").notNull().default("e2b"),
  region: varchar("region", { length: 100 }),
  cpuLimit: integer("cpu_limit"),
  memoryLimit: integer("memory_limit"),
  timeoutSeconds: integer("timeout_seconds").default(300),
  egressAllowlist: text("egress_allowlist").array().notNull().default([]),
  filesystemVolumes: text("filesystem_volumes").array().notNull().default([]),
  snapshotEnabled: boolean("snapshot_enabled").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const agentCredentials = pgTable("agent_credentials", {
  id: uuid("id").primaryKey().defaultRandom(),
  agentId: uuid("agent_id").notNull(),
  publicKey: text("public_key").notNull(),
  supervisorSignature: text("supervisor_signature"),
  status: credentialStatusEnum("status").default("active").notNull(),
  issuedAt: timestamp("issued_at", { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const agents = pgTable("agents", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  purpose: text("purpose").notNull(),
  status: agentStatusEnum("status").default("pending").notNull(),
  permittedActionCategories: actionTypeEnum("permitted_action_categories").array().notNull().default([]),
  supervisorId: uuid("supervisor_id").notNull(),
  credentialId: uuid("credential_id"),
  sandboxConfigId: uuid("sandbox_config_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const policies = pgTable("policies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  version: integer("version").notNull().default(1),
  rules: jsonb("rules").notNull(),
  scope: policyScopeEnum("scope").default("global").notNull(),
  status: policyStatusEnum("status").default("draft").notNull(),
  agentClassId: uuid("agent_class_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const policyEvaluations = pgTable("policy_evaluations", {
  id: uuid("id").primaryKey().defaultRandom(),
  actionId: uuid("action_id").notNull(),
  policyId: uuid("policy_id").notNull(),
  policyVersion: integer("policy_version").notNull(),
  result: outcomeEnum("result").notNull(),
  matchedRules: jsonb("matched_rules").default([]),
  evaluationLatencyMs: integer("evaluation_latency_ms"),
  evaluatedAt: timestamp("evaluated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const reasoningTraces = pgTable("reasoning_traces", {
  id: uuid("id").primaryKey().defaultRandom(),
  actionId: uuid("action_id").notNull(),
  prompt: text("prompt"),
  modelResponse: text("model_response"),
  toolCalls: jsonb("tool_calls").default([]),
  intermediateOutputs: jsonb("intermediate_outputs").default([]),
  finalAction: text("final_action"),
  modelProvider: varchar("model_provider", { length: 100 }),
  modelVersion: varchar("model_version", { length: 100 }),
  isHallucinationCascade: boolean("is_hallucination_cascade").default(false),
  cascadePointIndex: integer("cascade_point_index"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const actions = pgTable("actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  agentId: uuid("agent_id").notNull(),
  actionType: actionTypeEnum("action_type").notNull(),
  actionDetails: jsonb("action_details"),
  riskLevel: riskLevelEnum("risk_level").notNull(),
  riskScore: integer("risk_score"),
  outcome: outcomeEnum("outcome").default("pending").notNull(),
  reasoningTraceId: uuid("reasoning_trace_id"),
  policyEvaluationId: uuid("policy_evaluation_id"),
  approvalId: uuid("approval_id"),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const approvals = pgTable("approvals", {
  id: uuid("id").primaryKey().defaultRandom(),
  actionId: uuid("action_id").notNull(),
  supervisorId: uuid("supervisor_id").notNull(),
  status: approvalStatusEnum("status").default("pending").notNull(),
  decision: approvalStatusEnum("decision"),
  reason: text("reason"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  escalationId: uuid("escalation_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  agentId: uuid("agent_id"),
  actionId: uuid("action_id"),
  eventType: auditEventTypeEnum("event_type").notNull(),
  payload: jsonb("payload").notNull(),
  previousHash: varchar("previous_hash", { length: 128 }).notNull(),
  currentHash: varchar("current_hash", { length: 128 }).notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
});

export const supervisorAcknowledgments = pgTable("supervisor_acknowledgments", {
  id: uuid("id").primaryKey().defaultRandom(),
  supervisorId: uuid("supervisor_id").notNull(),
  agentId: uuid("agent_id").notNull(),
  acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }).defaultNow().notNull(),
});

// ─── Relations ──────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  agents: many(agents, { relationName: "supervisor" }),
  approvals: many(approvals, { relationName: "supervisor" }),
  acknowledgments: many(supervisorAcknowledgments),
}));

export const sandboxConfigsRelations = relations(sandboxConfigs, ({ many }) => ({
  agents: many(agents),
}));

export const agentCredentialsRelations = relations(agentCredentials, ({ one }) => ({
  agent: one(agents, {
    fields: [agentCredentials.agentId],
    references: [agents.id],
  }),
}));

export const agentsRelations = relations(agents, ({ one, many }) => ({
  supervisor: one(users, {
    fields: [agents.supervisorId],
    references: [users.id],
    relationName: "supervisor",
  }),
  credential: one(agentCredentials, {
    fields: [agents.credentialId],
    references: [agentCredentials.id],
  }),
  sandboxConfig: one(sandboxConfigs, {
    fields: [agents.sandboxConfigId],
    references: [sandboxConfigs.id],
  }),
  actions: many(actions),
  acknowledgments: many(supervisorAcknowledgments),
}));

export const policiesRelations = relations(policies, ({ many }) => ({
  evaluations: many(policyEvaluations),
}));

export const policyEvaluationsRelations = relations(policyEvaluations, ({ one }) => ({
  action: one(actions, {
    fields: [policyEvaluations.actionId],
    references: [actions.id],
  }),
  policy: one(policies, {
    fields: [policyEvaluations.policyId],
    references: [policies.id],
  }),
}));

export const reasoningTracesRelations = relations(reasoningTraces, ({ one }) => ({
  action: one(actions, {
    fields: [reasoningTraces.actionId],
    references: [actions.id],
  }),
}));

export const actionsRelations = relations(actions, ({ one }) => ({
  agent: one(agents, {
    fields: [actions.agentId],
    references: [agents.id],
  }),
  reasoningTrace: one(reasoningTraces, {
    fields: [actions.reasoningTraceId],
    references: [reasoningTraces.id],
  }),
  policyEvaluation: one(policyEvaluations, {
    fields: [actions.policyEvaluationId],
    references: [policyEvaluations.id],
  }),
  approval: one(approvals, {
    fields: [actions.approvalId],
    references: [approvals.id],
  }),
}));

export const approvalsRelations = relations(approvals, ({ one }) => ({
  action: one(actions, {
    fields: [approvals.actionId],
    references: [actions.id],
  }),
  supervisor: one(users, {
    fields: [approvals.supervisorId],
    references: [users.id],
    relationName: "supervisor",
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  agent: one(agents, {
    fields: [auditLogs.agentId],
    references: [agents.id],
  }),
  action: one(actions, {
    fields: [auditLogs.actionId],
    references: [actions.id],
  }),
}));

export const supervisorAcknowledgmentsRelations = relations(supervisorAcknowledgments, ({ one }) => ({
  supervisor: one(users, {
    fields: [supervisorAcknowledgments.supervisorId],
    references: [users.id],
  }),
  agent: one(agents, {
    fields: [supervisorAcknowledgments.agentId],
    references: [agents.id],
  }),
}));