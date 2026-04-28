# Phase 1 — Foundation (MVP) Implementation Plan

## Decisions Locked In

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Credential format | HMAC-signed JWTs | Simpler to implement; upgradeable to asymmetric keys in Phase 2. JWT payload: `{agent_id, supervisor_id, purpose, permitted_actions, iat, exp}` signed with HMAC secret. |
| Policy rule format | Condition-action DSL | JSON rules like `{ conditions: [{ field, operator, value }], effect: "allow" \| "deny", riskLevel: "low" \| "medium" \| "high" \| "critical" }`. Balanced between flexibility and evaluation speed. |
| Auth | Supabase email/password only | SSO/SAML is explicitly Phase 2 per PRD. |
| Dashboard data loading | Server Components + Server Actions | Next.js App Router native pattern. Server components fetch data directly, mutations use server actions. SSE added for live updates. |

---

## Current State

**Built:**
- Landing page (static marketing)
- Dashboard layout shell (sidebar, header, breadcrumbs)
- All dashboard route pages exist but are **skeleton/placeholder only** (no real data)
- Full Drizzle schema (13 tables, all enums, relations, indexes) — migration generated
- ShadCN component library + domain components (`MetricCard`, `AgentStatusCard`, `StatusBadge`, etc.)
- Design system (CSS variables matching `DESIGN.md`)
- `lib/db/index.ts` (Drizzle+postgres client)

**Not built:**
- No API routes (`app/api/` is empty)
- No authentication (no Supabase Auth, no middleware, no sessions)
- No data access layer (no service/query functions)
- No business logic (policy engine, credential issuance, audit chaining)
- No SSE implementation
- No seed data

---

## Phase 1 Scope (from PRD)

| # | Feature | P0 Items |
|---|---------|----------|
| 1 | Agent onboarding & Blended Identity | F1.1–F1.3 |
| 2 | Declarative policy engine + real-time evaluation | F2.1, F2.2 |
| 3 | Reasoning trace capture (LLM-agnostic) | F4.1 |
| 4 | Immutable audit log + search/filter | F4.3, F4.4 |
| 5 | Core dashboard (agents, verification, audit) | F2.5 (partial) |
| 6 | REST API + SSE event stream | F6.2, F6.3 |
| 7 | High-impact action approval workflow | F3.6, F3.7 |

---

## Dependency Graph

```
WS1 (Auth)
  └──→ WS2 (DAL + Seed)
        ├──→ WS3 (Agent/Identity API) ──┐
        ├──→ WS4 (Policy Engine API) ────┤
        │                              └──→ WS6 (Approvals API — needs risk classifier)
        ├──→ WS5 (Traces + Audit API)
        │     └──→ WS7 (SSE — needs audit logger)
        └──→ WS8 (Dashboard — needs all APIs)
```

**Recommended sequencing:** WS1 → WS2 → WS3 + WS4 + WS5 (parallel) → WS6 → WS7 → WS8

---

## WS1: Authentication & Session Foundation (~2-3 days)

| #  | Task | Key Files |
|----|------|-----------|
| 1.1 | Configure Supabase Auth browser client | `lib/auth/client.ts` |
| 1.2 | Configure Supabase Auth server client (cookie-based) | `lib/auth/server.ts` |
| 1.3 | Create `getUser()` helper for server contexts | `lib/auth/session.ts` |
| 1.4 | Add Next.js middleware: protect `/dashboard/*`, redirect unauthenticated | `middleware.ts` |
| 1.5 | Build login page with email/password form | `app/(auth)/login/page.tsx` |
| 1.6 | Build auth callback route handler | `app/auth/callback/route.ts` |
| 1.7 | Sign-up page (creates user in `users` table via Supabase trigger or server action) | `app/(auth)/signup/page.tsx` |
| 1.8 | Create Supabase trigger/function to sync `auth.users` → `public.users` | Supabase SQL migration |

---

## WS2: Data Access Layer + Seed Data (~2-3 days)

| #  | Task | Key Files |
|----|------|-----------|
| 2.1 | Agent query helpers (CRUD, list with filters, by supervisor) | `lib/db/queries/agents.ts` |
| 2.2 | User/supervisor query helpers | `lib/db/queries/users.ts` |
| 2.3 | Credential query helpers (issue, rotate, revoke, find active) | `lib/db/queries/credentials.ts` |
| 2.4 | Policy query helpers (CRUD, list by scope/status, activate) | `lib/db/queries/policies.ts` |
| 2.5 | Action query helpers (create, get, list with filters) | `lib/db/queries/actions.ts` |
| 2.6 | Trace query helpers (create, get, list by agent) | `lib/db/queries/traces.ts` |
| 2.7 | Approval query helpers (create, get, list, approve/reject) | `lib/db/queries/approvals.ts` |
| 2.8 | Audit log query helpers (write, search/filter, verify chain) | `lib/db/queries/audit.ts` |
| 2.9 | Agent class query helpers | `lib/db/queries/agent-classes.ts` |
| 2.10 | Comprehensive seed script with realistic data | `lib/db/seed.ts` |
| 2.11 | Add `db:seed` script to package.json | `package.json` |

---

## WS3: REST API — Agents, Supervisors, Credentials (~3-4 days)

| #  | Endpoint | Description |
|----|----------|-------------|
| 3.1 | Shared API infrastructure: error types, response helpers, Zod schemas, auth middleware | `lib/api/errors.ts`, `lib/api/validation.ts` |
| 3.2 | `POST /api/v1/agents` | Register agent (validate, insert, audit event) |
| 3.3 | `GET /api/v1/agents` | List agents (`?status=`, `?supervisor_id=`) |
| 3.4 | `GET /api/v1/agents/:id` | Agent detail with relations |
| 3.5 | `PATCH /api/v1/agents/:id` | Update agent, audit event |
| 3.6 | `DELETE /api/v1/agents/:id` | Decommission agent (`status=decommissioned`), audit |
| 3.7 | `POST /api/v1/agents/:id/credentials` | Issue HMAC-signed JWT credential. Generate HMAC secret, sign payload `{agent_id, supervisor_id, purpose, permitted_actions, iat, exp}`, store reference in DB. Set agent `status=active` if pending. |
| 3.8 | `GET /api/v1/agents/:id/credentials` | List credentials for agent |
| 3.9 | `POST /api/v1/credentials/:id/rotate` | Rotate: expire old credential, issue new, audit |
| 3.10 | `POST /api/v1/credentials/:id/revoke` | Revoke: set `revoked_at`, audit |
| 3.11 | `GET /api/v1/supervisors` | List supervisors |
| 3.12 | `GET /api/v1/supervisors/:id` | Supervisor detail |
| 3.13 | `GET /api/v1/supervisors/:id/agents` | Supervisor's agents |
| 3.14 | `POST /api/v1/supervisors/:id/acknowledge` | Acknowledge accountability for agent assignment |

### Credential JWT Structure

```json
{
  "agent_id": "uuid",
  "supervisor_id": "uuid",
  "purpose": "string",
  "permitted_actions": ["api_call", "db_read"],
  "iat": 1700000000,
  "exp": 1700086400
}
```

Signed with HMAC-SHA256 using a server-side secret. The `public_key` column in `agent_credentials` stores a reference identifier (not a cryptographic public key in Phase 1; upgraded to proper asymmetric keys in Phase 2).

---

## WS4: REST API — Policy Engine & Evaluation (~3-4 days)

| #  | Task | Description |
|----|------|-------------|
| 4.1 | Define policy rule JSON schema + Zod validation | `lib/engine/policy-schema.ts` |
| 4.2 | Build policy evaluation engine | `lib/engine/policy-evaluator.ts` |
| 4.3 | `POST /api/v1/policies` | Create policy with rules JSON |
| 4.4 | `GET /api/v1/policies` | List policies (`?scope=`, `?status=`) |
| 4.5 | `GET /api/v1/policies/:id` | Policy detail |
| 4.6 | `PUT /api/v1/policies/:id` | Update policy (auto-increment version), audit |
| 4.7 | `DELETE /api/v1/policies/:id` | Archive policy (`status=archived`), audit |
| 4.8 | `POST /api/v1/policies/:id/activate` | Set `status=active`, audit |
| 4.9 | `POST /api/v1/actions` | Submit action for verification: create action → run policy evaluator → create policy_evaluations → determine outcome → if high/critical, create approval request → write audit log |
| 4.10 | `GET /api/v1/actions/:id` | Action detail with policy evaluation results |
| 4.11 | `POST /api/v1/actions/:id/evaluate` | Re-evaluate action against current policies |

### Policy Rule DSL Schema

```json
{
  "rules": [
    {
      "name": "block_critical_db_operations",
      "conditions": [
        {
          "field": "action_type",
          "operator": "in",
          "value": ["db_delete", "db_write"]
        },
        {
          "field": "risk_level",
          "operator": "eq",
          "value": "critical"
        }
      ],
      "effect": "deny",
      "riskLevel": "critical"
    },
    {
      "name": "allow_read_operations",
      "conditions": [
        {
          "field": "action_type",
          "operator": "in",
          "value": ["db_read", "api_call", "file_read"]
        }
      ],
      "effect": "allow",
      "riskLevel": "low"
    }
  ]
}
```

**Supported operators:** `eq`, `neq`, `in`, `not_in`, `gt`, `gte`, `lt`, `lte`, `contains`

**Evaluation order:**
1. Fetch all applicable policies: global → agent_class → agent-specific
2. Evaluate each policy's rules against the action context
3. Collect all matching rules and their effects
4. If any rule denies → outcome is `blocked`
5. If all matching rules allow → outcome is `allowed`
6. Target: <50ms P99 evaluation latency

---

## WS5: REST API — Reasoning Traces & Audit (~2 days)

| #  | Endpoint | Description |
|----|----------|-------------|
| 5.1 | Build audit log writer service | `lib/audit/logger.ts` — `writeAuditEvent()` computes `previous_hash` from last entry, `current_hash` of payload, inserts. Enforces append-only. |
| 5.2 | `POST /api/v1/traces` | Capture reasoning trace linked to action |
| 5.3 | `GET /api/v1/traces/:id` | Full trace detail |
| 5.4 | `GET /api/v1/agents/:id/traces` | List traces for agent (paginated) |
| 5.5 | `GET /api/v1/audit` | Search/filter (`?agent_id=`, `?event_type=`, `?from=`, `?to=`, `?outcome=`) |
| 5.6 | `GET /api/v1/audit/:id` | Specific audit entry |
| 5.7 | `GET /api/v1/audit/verify` | Verify chain integrity (walk hash chain) |

### Audit Log Hash Chaining

Each `audit_logs` entry computes:
- `previous_hash`: SHA-256 of the previous entry's `current_hash`
- `current_hash`: SHA-256 of `{id, agent_id, action_id, event_type, payload, timestamp, previous_hash}`

For the first entry, `previous_hash` is a fixed genesis hash. This provides tamper evidence without Merkle tree overhead (Phase 3 adds Merkle proofs).

---

## WS6: REST API — Approvals (~2 days)

| #  | Task/Endpoint | Description |
|----|---------------|-------------|
| 6.1 | Build risk classifier | `lib/engine/risk-classifier.ts` — Maps `action_type` → default risk level. Policy rules can override. Defaults: `db_delete` → critical, `data_export` / `financial_transaction` → high, `db_write` / `file_write` → medium, `db_read` / `api_call` / `file_read` → low. |
| 6.2 | `GET /api/v1/approvals` | List approvals (`?supervisor_id=`, `?status=pending`) |
| 6.3 | `GET /api/v1/approvals/:id` | Approval detail with full context (action, reasoning trace, policy evaluations, risk score) |
| 6.4 | `POST /api/v1/approvals/:id/approve` | Approve: update approval status, set action `outcome=allowed`, write audit |
| 6.5 | `POST /api/v1/approvals/:id/reject` | Reject: update approval status, set action `outcome=blocked`, write audit |

---

## WS7: SSE Event Stream (~1 day)

| #  | Task | Key Files |
|----|------|-----------|
| 7.1 | Build in-memory EventEmitter for SSE | `lib/events/emitter.ts` |
| 7.2 | Wire `writeAuditEvent()` → emit to event bus | Update `lib/audit/logger.ts` |
| 7.3 | Wire approval creation → emit `approval_request` | Update action submission flow |
| 7.4 | `GET /api/v1/events` SSE route handler | `app/api/v1/events/route.ts` |

### SSE Event Types

```typescript
type SSEEvent =
  | { type: "action_result"; payload: { action_id: string; agent_id: string; outcome: string } }
  | { type: "approval_request"; payload: { approval_id: string; action_id: string; supervisor_id: string; risk_level: string } }
  | { type: "policy_violation"; payload: { action_id: string; agent_id: string; matched_rules: string[] } }
  | { type: "audit_event"; payload: { event_type: string; agent_id: string; timestamp: string } }
```

Phase 1 uses an in-memory EventEmitter (suitable for single-instance deployment). Phase 2/3 should upgrade to Redis Pub/Sub for multi-instance support.

---

## WS8: Dashboard — Live Data Integration (~4-5 days)

| #  | Task | Key Files |
|----|------|-----------|
| 8.1 | Dashboard overview: replace mocks with real queries (server component) | `app/(dashboard)/dashboard/page.tsx` |
| 8.2 | Agents list: real data table + search/filter | `app/(dashboard)/dashboard/agents/page.tsx` |
| 8.3 | Agent registration dialog (modal form → server action) | `components/domain/register-agent-dialog.tsx` |
| 8.4 | Agent detail page: status, credentials, actions, supervisor | `app/(dashboard)/dashboard/agents/[id]/page.tsx` |
| 8.5 | Credential management: issue, rotate, revoke on agent detail | `components/domain/credential-actions.tsx` |
| 8.6 | Policies list: real data table | `app/(dashboard)/dashboard/policies/page.tsx` |
| 8.7 | Policy create/edit form (JSON editor for rules DSL) | `components/policy/policy-editor.tsx` |
| 8.8 | Policy detail page: version history, activation controls | `app/(dashboard)/dashboard/policies/[id]/page.tsx` |
| 8.9 | Audit log page: real search/filter data table | `app/(dashboard)/dashboard/audit/page.tsx` |
| 8.10 | Approvals page: pending list with approve/reject actions | `app/(dashboard)/dashboard/approvals/page.tsx` |
| 8.11 | Approval detail: full context with trace, policy results | New detail route or dialog |
| 8.12 | Trace replay page: step-by-step reasoning chain | `app/(dashboard)/dashboard/traces/[id]/page.tsx` |
| 8.13 | SSE hook for live updates on dashboard | `hooks/use-sse-events.ts` |

---

## Estimated Timeline

| Workstream | Days | Depends On |
|-----------|------|------------|
| WS1: Auth | 2-3 | — |
| WS2: DAL + Seed | 2-3 | WS1 |
| WS3: Agent/Identity API | 3-4 | WS2 |
| WS4: Policy Engine API | 3-4 | WS2 |
| WS5: Traces + Audit API | 2 | WS2 |
| WS6: Approvals API | 2 | WS4 |
| WS7: SSE | 1 | WS5 |
| WS8: Dashboard | 4-5 | WS3-7 |
| **Total** | **~18-24 days** | |

**Parallel execution opportunity:** WS3, WS4, and WS5 can be developed concurrently after WS2 is complete, reducing wall-clock time to roughly 14-18 days.

---

## Key Risk Areas

1. **Policy evaluation performance** — Must hit <50ms P99. Need to benchmark the evaluator and optimize DB query patterns (eagerly load policies with indexed lookups on `(scope, status)`).
2. **Audit log hash chaining** — Concurrent writes need to handle `previous_hash` correctly. Use a DB-level transaction that locks the last row, or serialize audit writes through a single writer. Phase 1 can use a simple transaction with `SELECT ... ORDER BY timestamp DESC LIMIT 1 FOR UPDATE`.
3. **Credential JWT signing** — The HMAC secret needs secure storage (env variable for MVP, vault in production). Rotate the secret alongside Phase 2's credential lifecycle improvements.
4. **SSE in serverless/edge** — SSE connections may not survive long in edge deployments. Phase 1 assumes Node.js runtime; document this constraint for deployment.