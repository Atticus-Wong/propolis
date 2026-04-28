import { pgTable, pgEnum, uuid, text, varchar, timestamp, jsonb, boolean, integer, uniqueIndex, index } from "drizzle-orm/pg-core";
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

export const agentClasses = pgTable("agent_classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  description: text("description"),
  defaultSandboxConfigId: uuid("default_sandbox_config_id").references(() => sandboxConfigs.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const agentCredentials = pgTable("agent_credentials", {
  id: uuid("id").primaryKey().defaultRandom(),
  agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),
  publicKey: text("public_key").notNull(),
  supervisorSignature: text("supervisor_signature"),
  status: credentialStatusEnum("status").default("active").notNull(),
  issuedAt: timestamp("issued_at", { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_agent_credentials_agent_status").on(table.agentId, table.status),
  index("idx_agent_credentials_expires").on(table.expiresAt),
]);

export const agents = pgTable("agents", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  purpose: text("purpose").notNull(),
  status: agentStatusEnum("status").default("pending").notNull(),
  permittedActionCategories: actionTypeEnum("permitted_action_categories").array().notNull().default([]),
  supervisorId: uuid("supervisor_id").notNull().references(() => users.id, { onDelete: "restrict" }),
  classId: uuid("class_id").references(() => agentClasses.id, { onDelete: "set null" }),
  sandboxConfigId: uuid("sandbox_config_id").references(() => sandboxConfigs.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_agents_supervisor").on(table.supervisorId),
  index("idx_agents_class").on(table.classId),
]);

export const policies = pgTable("policies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  version: integer("version").notNull().default(1),
  rules: jsonb("rules").notNull(),
  scope: policyScopeEnum("scope").default("global").notNull(),
  status: policyStatusEnum("status").default("draft").notNull(),
  agentClassId: uuid("agent_class_id").references(() => agentClasses.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_policies_scope_status").on(table.scope, table.status),
]);

export const actions = pgTable("actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "restrict" }),
  actionType: actionTypeEnum("action_type").notNull(),
  actionDetails: jsonb("action_details"),
  riskLevel: riskLevelEnum("risk_level").notNull(),
  riskScore: integer("risk_score"),
  outcome: outcomeEnum("outcome").default("pending").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_actions_agent_timestamp").on(table.agentId, table.timestamp),
  index("idx_actions_outcome_risk").on(table.outcome, table.riskLevel),
  index("idx_actions_type_timestamp").on(table.actionType, table.timestamp),
]);

export const policyEvaluations = pgTable("policy_evaluations", {
  id: uuid("id").primaryKey().defaultRandom(),
  actionId: uuid("action_id").notNull().references(() => actions.id, { onDelete: "cascade" }),
  policyId: uuid("policy_id").notNull().references(() => policies.id, { onDelete: "restrict" }),
  policyVersion: integer("policy_version").notNull(),
  result: outcomeEnum("result").notNull(),
  matchedRules: jsonb("matched_rules").default([]),
  evaluationLatencyMs: integer("evaluation_latency_ms"),
  evaluatedAt: timestamp("evaluated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_policy_evaluations_action").on(table.actionId),
  index("idx_policy_evaluations_policy").on(table.policyId, table.actionId),
]);

export const reasoningTraces = pgTable("reasoning_traces", {
  id: uuid("id").primaryKey().defaultRandom(),
  actionId: uuid("action_id").notNull().references(() => actions.id, { onDelete: "cascade" }),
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
}, (table) => [
  index("idx_reasoning_traces_action").on(table.actionId),
]);

export const approvals = pgTable("approvals", {
  id: uuid("id").primaryKey().defaultRandom(),
  actionId: uuid("action_id").notNull().references(() => actions.id, { onDelete: "cascade" }),
  supervisorId: uuid("supervisor_id").notNull().references(() => users.id, { onDelete: "restrict" }),
  status: approvalStatusEnum("status").default("pending").notNull(),
  decision: approvalStatusEnum("decision"),
  reason: text("reason"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_approvals_action").on(table.actionId),
  index("idx_approvals_supervisor_status").on(table.supervisorId, table.status),
]);

export const escalations = pgTable("escalations", {
  id: uuid("id").primaryKey().defaultRandom(),
  approvalId: uuid("approval_id").notNull().references(() => approvals.id, { onDelete: "cascade" }),
  escalatedToSupervisorId: uuid("escalated_to_supervisor_id").notNull().references(() => users.id, { onDelete: "restrict" }),
  reason: text("reason"),
  escalatedAt: timestamp("escalated_at", { withTimezone: true }).defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
}, (table) => [
  index("idx_escalations_approval").on(table.approvalId),
]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  agentId: uuid("agent_id").references(() => agents.id, { onDelete: "restrict" }),
  actionId: uuid("action_id").references(() => actions.id, { onDelete: "restrict" }),
  eventType: auditEventTypeEnum("event_type").notNull(),
  payload: jsonb("payload").notNull(),
  previousHash: varchar("previous_hash", { length: 128 }).notNull(),
  currentHash: varchar("current_hash", { length: 128 }).notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_audit_logs_agent_timestamp").on(table.agentId, table.timestamp),
  index("idx_audit_logs_event_timestamp").on(table.eventType, table.timestamp),
]);

export const supervisorAcknowledgments = pgTable("supervisor_acknowledgments", {
  id: uuid("id").primaryKey().defaultRandom(),
  supervisorId: uuid("supervisor_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),
  acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }).defaultNow().notNull(),
});

// ─── Relations ──────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  agents: many(agents, { relationName: "supervisor" }),
  approvals: many(approvals, { relationName: "supervisor" }),
  escalations: many(escalations, { relationName: "escalated_supervisor" }),
  acknowledgments: many(supervisorAcknowledgments),
}));

export const sandboxConfigsRelations = relations(sandboxConfigs, ({ many }) => ({
  agents: many(agents),
  agentClasses: many(agentClasses),
}));

export const agentClassesRelations = relations(agentClasses, ({ one, many }) => ({
  defaultSandboxConfig: one(sandboxConfigs, {
    fields: [agentClasses.defaultSandboxConfigId],
    references: [sandboxConfigs.id],
  }),
  agents: many(agents),
  policies: many(policies),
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
  class: one(agentClasses, {
    fields: [agents.classId],
    references: [agentClasses.id],
  }),
  sandboxConfig: one(sandboxConfigs, {
    fields: [agents.sandboxConfigId],
    references: [sandboxConfigs.id],
  }),
  credentials: many(agentCredentials),
  actions: many(actions),
  acknowledgments: many(supervisorAcknowledgments),
}));

export const policiesRelations = relations(policies, ({ one, many }) => ({
  agentClass: one(agentClasses, {
    fields: [policies.agentClassId],
    references: [agentClasses.id],
  }),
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

export const actionsRelations = relations(actions, ({ one, many }) => ({
  agent: one(agents, {
    fields: [actions.agentId],
    references: [agents.id],
  }),
  reasoningTrace: many(reasoningTraces),
  policyEvaluations: many(policyEvaluations),
  approval: many(approvals),
}));

export const approvalsRelations = relations(approvals, ({ one, many }) => ({
  action: one(actions, {
    fields: [approvals.actionId],
    references: [actions.id],
  }),
  supervisor: one(users, {
    fields: [approvals.supervisorId],
    references: [users.id],
    relationName: "supervisor",
  }),
  escalations: many(escalations),
}));

export const escalationsRelations = relations(escalations, ({ one }) => ({
  approval: one(approvals, {
    fields: [escalations.approvalId],
    references: [approvals.id],
  }),
  escalatedToSupervisor: one(users, {
    fields: [escalations.escalatedToSupervisorId],
    references: [users.id],
    relationName: "escalated_supervisor",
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