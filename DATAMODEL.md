# Data Model Specification

This document defines the relational data model for Propolis, including all tables, foreign key constraints, indexes, and design decisions. It serves as the canonical reference for schema changes.

---

## 1. Entity-Relationship Diagram

```
┌──────────────┐        ┌──────────────────┐        ┌─────────────────┐
│     User      │◀──────│   AgentCredential │──────▶│     Agent        │
│  (Supervisor) │       └──────────────────┘        └──────┬──────────┘
└──────┬───────┘                                          │
       │                     ┌─────────────────┐         │
       │                     │  AgentClass      │◀────────┤
       │                     └──────┬──────────┘         │
       │                            │                    │
       │                            ▼                    │
       │                     ┌─────────────────┐         │
       │                     │    Policy         │         │
       │                     └──────┬──────────┘         │
       │                            │                    │
       │                            ▼                    │
       │                     ┌──────────────────┐         │
       │                     │ PolicyEvaluation │◀──┐     │
       │                     └──────────────────┘   │     │
       │                                            │     │
       │              ┌─────────────────┐           │     │
       │              │  ReasoningTrace  │◀──┐      │     │
       │              └─────────────────┘   │      │     │
       │                                     │      │     │
       │              ┌─────────────────┐    │      │     │
       │              │     Action       │◀───┼──────┼─────┘
       │              └──────┬──────────┘    │      │
       │                     │               │      │
       │                     ▼               │      │
       │              ┌─────────────────┐    │      │
       │              │   Approval       │────┘      │
       │              └──────┬──────────┘           │
       │                     │                       │
       │                     ▼                       │
       │              ┌─────────────────┐            │
       │              │   Escalation     │            │
       │              └─────────────────┘            │
       │                                            │
       │              ┌─────────────────┐           │
       │              │    AuditLog      │◀──────────┘
       │              └─────────────────┘
       │
       │              ┌──────────────────────┐
       └──────────────│SupervisorAcknowledgment│
                      └──────────────────────┘

┌──────────────────┐
│  SandboxConfig   │◀──── Agents
└──────────────────┘
```

---

## 2. Tables

### 2.1 `users`

Stores human supervisors, admins, and other platform users. Integrated with SSO/SAML.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `email` | `varchar(255)` | NOT NULL, UNIQUE | User email (SSO-linked) |
| `name` | `varchar(255)` | NOT NULL | Display name |
| `sso_provider` | `varchar(100)` | nullable | SSO identity provider (e.g., "okta", "azure_ad") |
| `role` | `user_role` | NOT NULL, default `'supervisor'` | Platform role |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last update timestamp |

**Enum: `user_role`** — `admin`, `ciso`, `compliance_officer`, `security_engineer`, `platform_engineer`, `developer`, `supervisor`

### 2.2 `agent_classes`

Groups agents by type/purpose. Policies can be scoped to an agent class so all agents in that class inherit the same governance rules.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `name` | `varchar(255)` | NOT NULL, UNIQUE | Class name (e.g., "customer_support_bot") |
| `description` | `text` | nullable | Human-readable description of this agent class |
| `default_sandbox_config_id` | `uuid` | FK → `sandbox_configs.id`, nullable | Default sandbox config for agents in this class |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last update timestamp |

### 2.3 `sandbox_configs`

Defines sandbox execution environment configurations. Each agent references a config (directly or via its class default).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `name` | `varchar(255)` | NOT NULL | Config name |
| `backend_type` | `sandbox_backend` | NOT NULL, default `'e2b'` | Sandbox technology |
| `region` | `varchar(100)` | nullable | Deployment region |
| `cpu_limit` | `integer` | nullable | CPU units |
| `memory_limit` | `integer` | nullable | Memory in MB |
| `timeout_seconds` | `integer` | default `300` | Max execution time |
| `egress_allowlist` | `text[]` | NOT NULL, default `{}` | Allowed outbound endpoints |
| `filesystem_volumes` | `text[]` | NOT NULL, default `{}` | Permitted volume mounts |
| `snapshot_enabled` | `boolean` | NOT NULL, default `false` | Whether snapshots are retained |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last update timestamp |

**Enum: `sandbox_backend`** — `e2b`, `firecracker`, `gvisor`, `kata`, `daytona`, `fargate`, `cloud_run`

### 2.4 `agents`

Registered AI agents. Each agent has a mandatory supervisor (Blended Identity link), an optional class for policy inheritance, and an optional sandbox config override.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `name` | `varchar(255)` | NOT NULL | Agent display name |
| `purpose` | `text` | NOT NULL | Declared purpose (drift detection target) |
| `status` | `agent_status` | NOT NULL, default `'pending'` | Lifecycle state |
| `permitted_action_categories` | `action_type[]` | NOT NULL, default `{}` | Allowed action types |
| `supervisor_id` | `uuid` | NOT NULL, FK → `users.id` | Accountable human (Blended Identity) |
| `class_id` | `uuid` | FK → `agent_classes.id`, nullable | Agent class for policy scoping |
| `sandbox_config_id` | `uuid` | FK → `sandbox_configs.id`, nullable | Sandbox config (overrides class default if set) |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last update timestamp |

**Enum: `agent_status`** — `pending`, `active`, `suspended`, `decommissioned`

> `credentialId` removed. The active credential for an agent is found via `SELECT * FROM agent_credentials WHERE agent_id = ? AND status = 'active'`.

### 2.5 `agent_credentials`

Cryptographic credentials issued to agents. Linked to supervisor via signature. Supports credential lifecycle (rotation, revocation).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `agent_id` | `uuid` | NOT NULL, FK → `agents.id` | Owning agent |
| `public_key` | `text` | NOT NULL | Agent's public key |
| `supervisor_signature` | `text` | nullable | Supervisor's cryptographic signature (verifies Blended Identity binding) |
| `status` | `credential_status` | NOT NULL, default `'active'` | Credential lifecycle state |
| `issued_at` | `timestamptz` | NOT NULL, default `now()` | Issuance timestamp |
| `expires_at` | `timestamptz` | nullable | Expiration timestamp |
| `revoked_at` | `timestamptz` | nullable | Revocation timestamp (null if active) |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Record creation timestamp |

**Enum: `credential_status`** — `active`, `expired`, `revoked`

### 2.6 `policies`

Declarative governance policies. Scoped globally, to an agent class, or to a specific agent.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `name` | `varchar(255)` | NOT NULL | Policy name |
| `version` | `integer` | NOT NULL, default `1` | Policy version (incremented on update) |
| `rules` | `jsonb` | NOT NULL | Policy rules (declarative YAML/JSON structure) |
| `scope` | `policy_scope` | NOT NULL, default `'global'` | Policy applicability |
| `status` | `policy_status` | NOT NULL, default `'draft'` | Policy lifecycle state |
| `agent_class_id` | `uuid` | FK → `agent_classes.id`, nullable | Required when scope = `agent_class` |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last update timestamp |

**Enums:**
- **`policy_scope`** — `global`, `agent_class`, `agent`
- **`policy_status`** — `draft`, `active`, `archived`

### 2.7 `actions`

Every agent action submitted through Propolis. The central record linking policy evaluations, reasoning traces, and approvals.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `agent_id` | `uuid` | NOT NULL, FK → `agents.id` | Acting agent |
| `action_type` | `action_type` | NOT NULL | Action category |
| `action_details` | `jsonb` | nullable | Full action payload |
| `risk_level` | `risk_level` | NOT NULL | Classified risk level |
| `risk_score` | `integer` | nullable | Numerical risk score (0-100) |
| `outcome` | `outcome` | NOT NULL, default `'pending'` | Action result |
| `timestamp` | `timestamptz` | NOT NULL, default `now()` | When the action occurred |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Record creation timestamp |

**Enums:**
- **`action_type`** — `api_call`, `db_read`, `db_write`, `db_delete`, `file_read`, `file_write`, `network_request`, `data_export`, `financial_transaction`, `model_inference`, `tool_call`, `other`
- **`risk_level`** — `low`, `medium`, `high`, `critical`
- **`outcome`** — `allowed`, `blocked`, `pending`

> `reasoningTraceId` and `approvalId` removed from this table. Traversals:
> - Reasoning trace: `SELECT * FROM reasoning_traces WHERE action_id = ?`
> - Approval: `SELECT * FROM approvals WHERE action_id = ?`
> - Policy evaluations: `SELECT * FROM policy_evaluations WHERE action_id = ?`

### 2.8 `policy_evaluations`

Records the result of evaluating one or more policies against an action. An action may have multiple policy evaluations (one per active policy).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `action_id` | `uuid` | NOT NULL, FK → `actions.id` | Evaluated action |
| `policy_id` | `uuid` | NOT NULL, FK → `policies.id` | Policy that was evaluated |
| `policy_version` | `integer` | NOT NULL | Snapshot of policy version at evaluation time |
| `result` | `outcome` | NOT NULL | Evaluation result |
| `matched_rules` | `jsonb` | default `[]` | Rules that matched |
| `evaluation_latency_ms` | `integer` | nullable | Evaluation duration (NFR: < 50ms P99) |
| `evaluated_at` | `timestamptz` | NOT NULL, default `now()` | When evaluation occurred |

### 2.9 `reasoning_traces`

Captures the full decision chain behind an agent action — the foundation for post-incident investigation and hallucination snowball detection.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `action_id` | `uuid` | NOT NULL, FK → `actions.id` | Associated action |
| `prompt` | `text` | nullable | Original prompt sent to model |
| `model_response` | `text` | nullable | Model's raw response |
| `tool_calls` | `jsonb` | default `[]` | Ordered list of tool invocations |
| `intermediate_outputs` | `jsonb` | default `[]` | Step-by-step outputs |
| `final_action` | `text` | nullable | The action the agent decided on |
| `model_provider` | `varchar(100)` | nullable | LLM provider (e.g., "anthropic", "openai") |
| `model_version` | `varchar(100)` | nullable | Model version (e.g., "claude-3.5-sonnet") |
| `is_hallucination_cascade` | `boolean` | default `false` | Whether a cascade was detected |
| `cascade_point_index` | `integer` | nullable | Step index where the cascade originated |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Record creation timestamp |

### 2.10 `approvals`

Records human approval/rejection of high-impact actions. An action can have at most one approval.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `action_id` | `uuid` | NOT NULL, FK → `actions.id`, UNIQUE | One approval per action |
| `supervisor_id` | `uuid` | NOT NULL, FK → `users.id` | Deciding supervisor |
| `status` | `approval_status` | NOT NULL, default `'pending'` | Current approval state |
| `decision` | `approval_status` | nullable | Final decision |
| `reason` | `text` | nullable | Supervisor's reason |
| `decided_at` | `timestamptz` | nullable | When decision was made |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last update timestamp |

**Enum: `approval_status`** — `pending`, `approved`, `rejected`, `escalated`, `auto_rejected`

### 2.11 `escalations`

Records when an approval request is escalated to a secondary supervisor (F3.8).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `approval_id` | `uuid` | NOT NULL, FK → `approvals.id` | The approval that was escalated |
| `escalated_to_supervisor_id` | `uuid` | NOT NULL, FK → `users.id` | Secondary supervisor |
| `reason` | `text` | nullable | Reason for escalation (e.g., timeout, complexity) |
| `escalated_at` | `timestamptz` | NOT NULL, default `now()` | When escalation occurred |
| `resolved_at` | `timestamptz` | nullable | When the escalation was resolved |

### 2.12 `audit_logs`

Append-only, cryptographically chained event log. The source of truth for regulatory compliance and post-incident investigation.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `agent_id` | `uuid` | FK → `agents.id`, nullable | Related agent (null for some event types) |
| `action_id` | `uuid` | FK → `actions.id`, nullable | Related action (null for non-action events) |
| `event_type` | `audit_event_type` | NOT NULL | Event category |
| `payload` | `jsonb` | NOT NULL | Full event details |
| `previous_hash` | `varchar(128)` | NOT NULL | Hash of previous log entry (chain integrity) |
| `current_hash` | `varchar(128)` | NOT NULL | Hash of this entry (tamper evidence) |
| `timestamp` | `timestamptz` | NOT NULL, default `now()` | Event timestamp |

**Enum: `audit_event_type`** — `action_submitted`, `policy_evaluated`, `action_approved`, `action_rejected`, `action_blocked`, `anomaly_detected`, `credential_issued`, `credential_rotated`, `credential_revoked`, `agent_registered`, `agent_decommissioned`, `sandbox_provisioned`, `sandbox_torn_down`, `policy_created`, `policy_activated`, `policy_updated`

> **Denormalization note:** `agent_id` is always populated even when `action_id` is present, because some events (e.g., `credential_issued`, `agent_registered`) have no action context. This avoids a join through `actions` just to find the agent.

### 2.13 `supervisor_acknowledgments`

Records that a supervisor has formally acknowledged accountability for an agent (F1.3).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique identifier |
| `supervisor_id` | `uuid` | NOT NULL, FK → `users.id` | Acknowledging supervisor |
| `agent_id` | `uuid` | NOT NULL, FK → `agents.id` | Agent being acknowledged |
| `acknowledged_at` | `timestamptz` | NOT NULL, default `now()` | When acknowledgment occurred |

---

## 3. Foreign Key Reference Map

| Child Table | FK Column | Parent Table | Parent Column | ON DELETE | Notes |
|-------------|-----------|--------------|---------------|-----------|-------|
| `agents` | `supervisor_id` | `users` | `id` | RESTRICT | Cannot delete user with active agents |
| `agents` | `class_id` | `agent_classes` | `id` | SET NULL | Agent keeps running if class deleted |
| `agents` | `sandbox_config_id` | `sandbox_configs` | `id` | SET NULL | Agent falls back to class default |
| `agent_credentials` | `agent_id` | `agents` | `id` | CASCADE | Credentials cleaned up with agent |
| `agent_classes` | `default_sandbox_config_id` | `sandbox_configs` | `id` | SET NULL | Class loses default if config deleted |
| `policies` | `agent_class_id` | `agent_classes` | `id` | SET NULL | Policy scope widens if class deleted |
| `actions` | `agent_id` | `agents` | `id` | RESTRICT | Cannot delete agent with actions |
| `policy_evaluations` | `action_id` | `actions` | `id` | CASCADE | Evaluations cleaned up with action |
| `policy_evaluations` | `policy_id` | `policies` | `id` | RESTRICT | Policy must exist for evaluation |
| `reasoning_traces` | `action_id` | `actions` | `id` | CASCADE | Trace cleaned up with action |
| `approvals` | `action_id` | `actions` | `id` | CASCADE | Approval cleaned up with action |
| `approvals` | `supervisor_id` | `users` | `id` | RESTRICT | Cannot delete user with approvals |
| `escalations` | `approval_id` | `approvals` | `id` | CASCADE | Escalation cleaned up with approval |
| `escalations` | `escalated_to_supervisor_id` | `users` | `id` | RESTRICT | Cannot delete escalated-to user |
| `audit_logs` | `agent_id` | `agents` | `id` | RESTRICT | Cannot delete agent with audit entries |
| `audit_logs` | `action_id` | `actions` | `id` | RESTRICT | Cannot delete action with audit entries |
| `supervisor_acknowledgments` | `supervisor_id` | `users` | `id` | CASCADE | Cleanup with user |
| `supervisor_acknowledgments` | `agent_id` | `agents` | `id` | CASCADE | Cleanup with agent |

---

## 4. Indexes

| Name | Table | Columns | Type | Purpose |
|------|-------|---------|------|---------|
| `idx_actions_agent_timestamp` | `actions` | `(agent_id, timestamp)` | B-tree | Agent action history (chronological) |
| `idx_actions_outcome_risk` | `actions` | `(outcome, risk_level)` | B-tree | Dashboard filtering by outcome/risk |
| `idx_actions_type_timestamp` | `actions` | `(action_type, timestamp)` | B-tree | Filter by action type over time |
| `idx_audit_logs_agent_timestamp` | `audit_logs` | `(agent_id, timestamp)` | B-tree | Audit trail per agent |
| `idx_audit_logs_event_timestamp` | `audit_logs` | `(event_type, timestamp)` | B-tree | Event type filtering |
| `idx_policy_evaluations_action` | `policy_evaluations` | `(action_id)` | B-tree | Look up policy results for an action |
| `idx_policy_evaluations_policy` | `policy_evaluations` | `(policy_id, action_id)` | B-tree | Policy evaluation history |
| `idx_approvals_supervisor_status` | `approvals` | `(supervisor_id, status)` | B-tree | Supervisor's pending approvals |
| `idx_approvals_action` | `approvals` | `(action_id)` | UNIQUE | One approval per action |
| `idx_reasoning_traces_action` | `reasoning_traces` | `(action_id)` | B-tree | Trace lookup by action |
| `idx_agent_credentials_agent_status` | `agent_credentials` | `(agent_id, status)` | B-tree | Find active credential for agent |
| `idx_agent_credentials_expires` | `agent_credentials` | `(expires_at)` | B-tree | Credential expiry monitoring |
| `idx_agents_supervisor` | `agents` | `(supervisor_id)` | B-tree | Agents by supervisor |
| `idx_agents_class` | `agents` | `(class_id)` | B-tree | Agents by class |
| `idx_policies_scope_status` | `policies` | `(scope, status)` | B-tree | Active policies by scope |
| `idx_escalations_approval` | `escalations` | `(approval_id)` | B-tree | Escalation lookup by approval |

---

## 5. Changes from Previous Schema

### 5.1 New Tables

| Table | Purpose |
|-------|---------|
| `agent_classes` | Groups agents by type/purpose for policy inheritance (referenced by `policies.agent_class_id` which previously pointed to a non-existent table) |
| `escalations` | Records approval escalations to secondary supervisors (F3.8; `approvals.escalation_id` previously referenced a non-existent table) |

### 5.2 Removed Columns (Circular FK Resolution)

| Table | Column Removed | Reason |
|-------|---------------|--------|
| `agents` | `credential_id` | Circular FK with `agent_credentials.agent_id`. The credential owns the FK; look up via `SELECT * FROM agent_credentials WHERE agent_id = ?`. |
| `actions` | `reasoning_trace_id` | Circular FK with `reasoning_traces.action_id`. The trace owns the FK; look up via `SELECT * FROM reasoning_traces WHERE action_id = ?`. |
| `actions` | `policy_evaluation_id` | Redundant — a one-to-many relationship. Look up via `SELECT * FROM policy_evaluations WHERE action_id = ?`. |
| `actions` | `approval_id` | Circular FK with `approvals.action_id`. The approval owns the FK; look up via `SELECT * FROM approvals WHERE action_id = ?`. |
| `approvals` | `escalation_id` | Circular FK with `escalations.approval_id`. The escalation owns the FK; look up via `SELECT * FROM escalations WHERE approval_id = ?`. |

### 5.3 New Columns

| Table | Column | Type | Reason |
|-------|--------|------|--------|
| `agents` | `class_id` | `uuid` (nullable FK → `agent_classes.id`) | Links agent to its class for policy scoping |

### 5.4 Added DB-Level Foreign Key Constraints

All foreign key columns now use `.references()` in Drizzle to enforce referential integrity at the database level, in addition to the existing Drizzle `relations()` for TypeScript-level joins.

---

## 6. Design Decisions

1. **Audit log denormalization.** `audit_logs` carries both `agent_id` and `action_id` (nullable) because some events (e.g., `credential_issued`, `agent_registered`) have no action context. `agent_id` is always populated so audit queries never need a join through `actions` to find the agent.

2. **Append-only audit log.** The `audit_logs` table should be protected by a database role that only has `INSERT` and `SELECT` privileges — no `UPDATE` or `DELETE`. The `previous_hash` / `current_hash` columns provide cryptographic tamper evidence; a future phase may upgrade to Merkle trees for more efficient verification.

3. **No soft deletes.** Agent decommissioning uses status transitions (`active → decommissioned`) rather than row deletion to preserve referential integrity and audit trails. All `ON DELETE RESTRICT` constraints on `agents` and `actions` enforce this at the database level.

4. **Circular FK elimination.** Four circular dependencies were identified and resolved by keeping the FK on the "child" side only. This eliminates insertion-order dependencies and simplifies the schema without losing query capability (all lookups remain efficient via indexes).

5. **Agent class inheritance.** When `agents.sandbox_config_id` is null, the agent inherits `agent_classes.default_sandbox_config_id`. This two-tier override model (agent → class → default) avoids redundant config duplication.

6. **One approval per action.** The `actions` → `approvals` relationship is 1:1, enforced by a unique index on `approvals.action_id`. An action that requires re-approval after escalation is represented by updating the existing approval record, not creating a new one.

7. **Escalation records.** An escalation is a dependent record of an approval — it does not exist without the approval. `ON DELETE CASCADE` from `approvals` to `escalations` reflects this lifecycle.
