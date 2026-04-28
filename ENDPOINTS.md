# Propolis — Web & API Endpoints

## Phase 1 — Foundation (MVP)

### API Endpoints

#### Agent Onboarding & Identity

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/agents` | Register a new agent |
| `GET` | `/api/v1/agents` | List all agents (supports filtering) |
| `GET` | `/api/v1/agents/:id` | Get agent details |
| `PATCH` | `/api/v1/agents/:id` | Update agent |
| `DELETE` | `/api/v1/agents/:id` | Decommission agent |
| `POST` | `/api/v1/agents/:id/credentials` | Issue Blended Identity credential |
| `GET` | `/api/v1/agents/:id/credentials` | List credentials for agent |
| `POST` | `/api/v1/credentials/:id/rotate` | Rotate credential |
| `POST` | `/api/v1/credentials/:id/revoke` | Revoke credential |

#### Supervisors

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/supervisors` | List supervisors |
| `GET` | `/api/v1/supervisors/:id` | Get supervisor details |
| `GET` | `/api/v1/supervisors/:id/agents` | Get supervisor's agents |
| `POST` | `/api/v1/supervisors/:id/acknowledge` | Acknowledge accountability for agent assignment |

#### Policies

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/policies` | Create policy |
| `GET` | `/api/v1/policies` | List policies (filterable) |
| `GET` | `/api/v1/policies/:id` | Get policy details |
| `PUT` | `/api/v1/policies/:id` | Update policy |
| `DELETE` | `/api/v1/policies/:id` | Delete policy |
| `POST` | `/api/v1/policies/:id/activate` | Activate a policy version |

#### Actions & Verification

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/actions` | Submit agent action for verification |
| `GET` | `/api/v1/actions/:id` | Get action details and outcome |
| `POST` | `/api/v1/actions/:id/evaluate` | Evaluate action against active policies |

#### Reasoning Traces

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/traces` | Capture a reasoning trace |
| `GET` | `/api/v1/traces/:id` | Get reasoning trace |
| `GET` | `/api/v1/agents/:id/traces` | List traces for an agent |

#### Audit Log

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/audit` | Search/filter audit logs |
| `GET` | `/api/v1/audit/:id` | Get specific audit entry |
| `GET` | `/api/v1/audit/verify` | Verify log chain integrity |

#### Approvals

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/approvals` | List pending approvals (filterable) |
| `GET` | `/api/v1/approvals/:id` | Get approval details with full context |
| `POST` | `/api/v1/approvals/:id/approve` | Approve a high-impact action |
| `POST` | `/api/v1/approvals/:id/reject` | Reject a high-impact action |

#### SSE

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/events` | SSE stream (action results, approval requests, anomaly alerts) |

### Web (Dashboard) Endpoints

| Route | Description |
|-------|-------------|
| `/dashboard` | Overview — active agents, verification status, flagged actions |
| `/dashboard/agents` | Agent list and management |
| `/dashboard/agents/[id]` | Agent detail — status, credentials, traces, actions |
| `/dashboard/policies` | Policy list and editor |
| `/dashboard/policies/[id]` | Policy detail and version history |
| `/dashboard/audit` | Audit log search and filtering |
| `/dashboard/approvals` | Approval queue for supervisor |
| `/dashboard/traces/[id]` | Reasoning trace step-by-step replay |

---

## Phase 2 — Hardening

### Additional API Endpoints

#### Behavioral Baselines & Anomaly

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/agents/:id/baseline` | Get behavioral baseline for agent |
| `POST` | `/api/v1/agents/:id/baseline/reset` | Reset baseline (retrain from scratch) |
| `GET` | `/api/v1/anomalies` | List detected anomalies |
| `GET` | `/api/v1/anomalies/:id` | Get anomaly details |

#### Sandbox Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/sandbox-configs` | Create sandbox configuration |
| `GET` | `/api/v1/sandbox-configs` | List sandbox configurations |
| `GET` | `/api/v1/sandbox-configs/:id` | Get sandbox config |
| `PUT` | `/api/v1/sandbox-configs/:id` | Update sandbox config |
| `POST` | `/api/v1/sandboxes` | Provision a sandbox instance |
| `GET` | `/api/v1/sandboxes/:id` | Get sandbox status |
| `POST` | `/api/v1/sandboxes/:id/execute` | Execute action in sandbox |
| `POST` | `/api/v1/sandboxes/:id/snapshot` | Snapshot sandbox state |
| `POST` | `/api/v1/sandboxes/:id/restore` | Restore sandbox from snapshot |
| `DELETE` | `/api/v1/sandboxes/:id` | Teardown sandbox |
| `GET` | `/api/v1/sandbox-backends` | List available backend types and status |

#### Egress Policy

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/egress-policies` | List egress allowlist rules |
| `POST` | `/api/v1/egress-policies` | Create egress rule |
| `PUT` | `/api/v1/egress-policies/:id` | Update egress rule |
| `DELETE` | `/api/v1/egress-policies/:id` | Delete egress rule |

#### Hallucination Detection

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/hallucination-detections` | List hallucination cascade detections |
| `GET` | `/api/v1/hallucination-detections/:id` | Get detection detail with cascade point |

#### Approval Escalation

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/approvals/:id/escalate` | Manually escalate approval |
| `GET` | `/api/v1/escalations` | List escalation history |

#### SSO/SAML

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/auth/sso/:provider` | Initiate SSO login |
| `GET` | `/api/v1/auth/sso/:provider/callback` | SSO callback |
| `GET` | `/api/v1/auth/saml/metadata` | SAML metadata endpoint |

### Additional Web Endpoints

| Route | Description |
|-------|-------------|
| `/dashboard/sandboxes` | Sandbox management and configuration |
| `/dashboard/sandboxes/[id]` | Sandbox instance detail and live status |
| `/dashboard/baselines` | Behavioral baseline viewer and anomaly scores |
| `/dashboard/anomalies` | Anomaly detection timeline and details |
| `/dashboard/egress` | Egress policy management |

---

## Phase 3 — Compliance & Scale

### Additional API Endpoints

#### Compliance

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/compliance/eu-ai-act` | EU AI Act compliance readiness assessment |
| `GET` | `/api/v1/compliance/eu-ai-act/export` | Export EU AI Act compliance report |
| `POST` | `/api/v1/compliance/export` | Generate regulatory export (configurable format) |

#### Policy Templates

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/policy-templates` | List available templates |
| `GET` | `/api/v1/policy-templates/:id` | Get template details |
| `POST` | `/api/v1/policy-templates/:id/instantiate` | Create policy from template |

#### Webhooks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/webhooks` | Create webhook subscription |
| `GET` | `/api/v1/webhooks` | List webhooks |
| `PATCH` | `/api/v1/webhooks/:id` | Update webhook |
| `DELETE` | `/api/v1/webhooks/:id` | Delete webhook |
| `POST` | `/api/v1/webhooks/:id/test` | Test webhook delivery |

#### Prompt Injection Detection

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/prompt-injection/scan` | Scan input for injection patterns |
| `GET` | `/api/v1/prompt-injection/detections` | List historical detections |

#### Tamper Evidence

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/audit/merkle-proof/:id` | Get Merkle proof for audit entry |
| `POST` | `/api/v1/audit/verify-chain` | Verify full audit chain integrity |

### Additional Web Endpoints

| Route | Description |
|-------|-------------|
| `/dashboard/compliance` | Compliance readiness dashboard |
| `/dashboard/webhooks` | Webhook subscription management |
| `/dashboard/templates` | Policy template library browser |