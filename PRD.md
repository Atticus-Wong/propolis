# Product Requirements Document: Propolis

> *"Propolis" — the resin bees use to seal, protect, and fortify their hive. An apt metaphor for the trust layer that seals gaps in AI agent governance and fortifies enterprise deployments.*

---

## 1. Overview

**Propolis** is an AI Trust, Risk, and Security Management (AI TRiSM) platform that provides enterprises with a non-negotiable governance layer for production AI agents. Driven by the EU AI Act and global regulatory mandates taking effect in 2026, Propolis enforces **continuous verification**, **blended identity**, **deep isolation**, and **full auditability** for every autonomous agent an organization deploys.

### 1.1 Problem Statement

Enterprises deploying AI agents face three critical gaps:

1. **Accountability gap** — Autonomous agents act without traceable attribution to a human supervisor, making it impossible to assign responsibility when things go wrong.
2. **Containment gap** — Agents operate with broad permissions and unrestricted network access, creating blast radius risks that organizations cannot tolerate.
3. **Auditability gap** — Standard logs capture *what* happened but not *why*, making it impossible to diagnose hallucination snowballing, misaligned goals, or cascading failures after an incident.

These gaps are no longer just operational risks — they are **regulatory violations** under the EU AI Act and similar frameworks.

### 1.2 Product Vision

Propolis becomes the mandatory trust layer between an enterprise's AI agents and their production environment. No agent touches production infrastructure, data, or users without passing through Propolis for identity verification, policy enforcement, execution isolation, and continuous audit logging.

### 1.3 Target Users

| Persona | Role | Primary Need |
|---------|------|-------------|
| **CISO / Risk Officer** | Executive oversight | Regulatory compliance evidence, risk posture visibility |
| **Compliance Officer** | Regulatory adherence | EU AI Act (and similar) compliance reporting, audit readiness |
| **AI/ML Platform Engineer** | Agent deployment | Safe agent deployment pipelines, sandbox configuration |
| **Security Engineer** | Runtime protection | Threat detection, isolation policies, approval workflows |
| **Agent Supervisor** (Human-in-the-loop) | Operational accountability | Action approval, override capability, incident investigation |
| **Developer** | Integration | SDK/APIs to wrap agent actions through Propolis |

---

## 2. Core Product Pillars

### Pillar 1: Blended Identity & Accountability

Every agent must carry a **Blended Identity** — a cryptographically verified identity that links an autonomous agent to the human who is accountable for its actions.

**Key Concepts:**
- **Agent Credential**: A unique, signed identity issued to each agent at onboarding. Contains the agent's purpose, permitted action scope, and the identity of its human supervisor.
- **Supervisor Link**: A mandatory, verifiable binding between an agent credential and a human identity (via SSO/SAML). The supervisor is the legal and operational accountable party.
- **Action Attribution**: Every action an agent takes is tagged with its Blended Identity, ensuring full traceability from outcome back to the responsible human.

### Pillar 2: Continuous Verification

Replace point-in-time compliance checks with **continuous, runtime verification** that monitors agent behavior in real time and enforces policy at the execution boundary.

**Key Concepts:**
- **Policy Engine**: A declarative rules layer that defines what agents are permitted to do, under what conditions, and with what constraints. Policies are evaluated per-action, not per-deployment.
- **Behavioral Baselines**: Propolis establishes normal behavioral profiles for each agent class and flags deviations (e.g., unexpected API calls, anomalous data access patterns, prompt injection indicators).
- **Verification Gate**: Every agent action passes through a verification gate before execution. Low-risk actions proceed automatically if they match policy; high-risk actions are held for human approval.

### Pillar 3: Deep Isolation & Sandboxing

Production agents must execute within hardened isolation boundaries that limit their blast radius and enforce the principle of least privilege.

**Key Concepts:**
- **Execution Sandbox**: Each agent runs within an isolated execution environment with restricted network egress, filesystem access, and compute boundaries. Propolis supports multiple sandbox backends so enterprises can choose the isolation depth and operational model that fits their risk posture (see *Sandbox Backend Options* below).
- **Egress Policy**: Network access is deny-by-default. Agents may only call whitelisted endpoints. All outbound requests are logged and inspectable.
- **High-Impact Action Queue**: Actions classified as high-impact (e.g., database deletes, writes to production systems, large data exfiltration, financial transactions) require manual approval from the agent's supervisor before execution.

**Sandbox Backend Options:**

Propolis adopts a pluggable sandbox orchestration layer so teams can select the isolation technology that matches their latency, compliance, and operational requirements. The recommended primary backend is **E2B** for speed-to-market, with a path to self-hosted **Firecracker** or **gVisor** for enterprises that require full infrastructure control.

| Backend | Type | Startup Latency | Isolation Level | Best For | Considerations |
|---------|------|-----------------|-----------------|----------|----------------|
| **E2B** (Recommended primary) | Managed Firecracker microVMs | <200ms (same-region) | VM-level (KVM) | Fastest integration; purpose-built for AI agent code execution; supports code interpreter, file I/O, browser use, and computer use sandboxes | Managed service; BYOC/self-hosted available for enterprise |
| **Daytona** | Managed Firecracker microVMs | <90ms | VM-level (KVM) | Developer-centric sandboxes with snapshot/restore, multi-region, and computer use (Linux/macOS/Windows desktops) | Managed service; open-source control plane; self-hosted option |
| **AWS Firecracker** (self-hosted) | Open-source microVM | ~125ms | VM-level (KVM) | Maximum control over infrastructure; suitable for enterprises already on AWS | Requires orchestrator layer; no managed offering — must build provisioning/teardown yourself |
| **gVisor** (self-hosted) | Open-source application kernel | <50ms (container-speed) | Application kernel (syscall filter) | Lowest overhead; runs as a container runtime; ideal when VM-level isolation is unnecessary or KVM is unavailable | Weaker isolation than VM-based options; not suitable for fully untrusted workloads |
| **Kata Containers** (self-hosted) | Open-source lightweight VM containers | ~1-2s | VM-level (hardware virtualization) | OCI-compatible; integrates with Kubernetes CRI; supports multiple hypervisors (QEMU, Cloud-Hypervisor, Firecracker) | Higher startup latency than Firecracker/gVisor; good for longer-lived agent sessions |
| **AWS Fargate** | Managed container compute | ~10-30s (cold start) | VM-level (Firecracker) | Long-running agent workloads; teams already using ECS/EKS; no infrastructure management | Higher cold-start latency; per-task isolation but less granular control; VPC-based egress control |
| **Google Cloud Run** | Managed container compute | ~1-5s (cold start) | Application kernel (gVisor) | HTTP-triggered agent actions; teams already on GCP; auto-scaling | Less suited for long-running or stateful agents; gVisor isolation only |


**Network Egress Control Options:**

| Layer | Service / Technology | Scope | Notes |
|-------|---------------------|-------|-------|
| **Cloud VPC** | AWS VPC + Security Groups + NACLs; GCP VPC + Firewall Rules | Infrastructure-level | Deny-by-default at the network layer; essential baseline for all deployments |
| **Private Endpoints** | AWS PrivateLink / VPC Endpoints; GCP Private Service Connect | Service-level | Restrict egress to specific AWS/GCP services without internet traversal |
| **Service Mesh** | Istio / Envoy sidecar; Cilium (eBPF) | Application-level | Fine-grained per-request egress policies; L7 routing; mTLS between services |
| **API Gateway / Proxy** | Envoy, Kong, or custom egress proxy | Request-level | Inspect and filter outbound HTTP requests; enforce allowlists at the API level |
| **DNS-level** | AWS Route 53 Resolver DNS Firewall; Cloudflare Gateway | DNS-level | Block DNS resolution for unauthorized domains |

**Recommendation:** Start with **E2B** as the sandbox backend for rapid development (Phase 1-2), with an abstraction layer that allows swapping to self-hosted Firecracker or gVisor for Phase 3 enterprise deployments that require on-prem or VPC-deployed sandboxing. Use **AWS VPC + Security Groups** as the baseline egress control, with an **Envoy egress proxy** for application-level request filtering.

### Pillar 4: Traceability & Audit

Standard logs are insufficient. Enterprises require **step-by-step traceability** that captures the reasoning chain behind every agent action, enabling humans to understand *why* an agent failed or deviated.

**Key Concepts:**
- **Reasoning Trace**: Propolis captures the full decision chain for each agent action — the prompt, the model's reasoning tokens, the tool calls made, the intermediate outputs, and the final action. This is the foundation for post-incident investigation.
- **Hallucination Snowball Detection**: Propolis detects when an agent's early hallucination or incorrect assumption cascades into increasingly confident but wrong downstream actions, and surfaces the cascade point to human investigators.
- **Immutable Audit Log**: Append-only, cryptographically chained log of all agent actions, reasoning traces, policy decisions, and supervisor approvals. Tamper-evident and exportable for regulatory submissions.

---

## 3. Features & Requirements

### 3.1 Agent Onboarding & Identity Registration

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F1.1 | Agent Registration | Register a new agent with name, purpose description, permitted action categories, and assigned human supervisor | P0 |
| F1.2 | Blended Identity Issuance | Generate and sign a Blended Identity credential linking the agent to its supervisor (via SSO integration) | P0 |
| F1.3 | Supervisor Verification | Validate that the assigned supervisor exists, is active, and has acknowledged accountability for the agent | P0 |
| F1.4 | Agent Credential Lifecycle | Rotation, revocation, and renewal of agent credentials with supervisor notification | P1 |
| F1.5 | Agent Purpose Scoping | Define and enforce the agent's declared purpose; flag actions that drift beyond the stated purpose | P1 |

### 3.2 Continuous Verification Engine

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F2.1 | Declarative Policy Engine | Define governance policies as code (YAML/JSON) specifying permitted actions, constraints, and conditions | P0 |
| F2.2 | Real-Time Policy Evaluation | Evaluate every agent action against active policies at runtime before execution proceeds | P0 |
| F2.3 | Behavioral Baseline Profiling | Automatically establish normal behavior patterns per agent class and detect statistical deviations | P1 |
| F2.4 | Anomaly Scoring | Assign risk scores to actions based on deviation from baselines, policy sensitivity, and historical patterns | P1 |
| F2.5 | Continuous Verification Dashboard | Real-time view of all active agents, their verification status, flagged actions, and policy compliance posture | P0 |
| F2.6 | Prompt Injection Detection | Detect and block common prompt injection patterns in agent inputs and tool call arguments | P1 |

### 3.3 Sandboxing & Isolation

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F3.1 | Sandbox Provisioning — Pluggable Backend | Spin up isolated sandbox environments via a pluggable backend (E2B, Daytona, Firecracker, gVisor, Kata Containers, or cloud-managed Fargate/Cloud Run). Default: E2B for fastest integration; self-hosted Firecracker/gVisor for enterprises needing full infra control | P0 |
| F3.2 | Sandbox Backend Abstraction Layer | Unified SDK/API interface that normalizes sandbox lifecycle (create, execute, snapshot, teardown) across backends, enabling backend swaps without application changes | P0 |
| F3.3 | Network Egress Policy | Deny-by-default network policy with explicit allowlists for permitted endpoints; enforced at VPC level (AWS Security Groups / GCP Firewall) and application level (Envoy egress proxy) | P0 |
| F3.4 | Egress Proxy | Envoy-based egress proxy that inspects, logs, and filters all outbound HTTP requests from sandboxes; integrates with policy engine for real-time allow/deny decisions | P1 |
| F3.5 | Filesystem Isolation | Restrict agent filesystem access to designated volumes; log all file I/O | P0 |
| F3.6 | High-Impact Action Classification | Automatically classify actions by risk level based on policy rules (e.g., DB writes, data exfiltration, financial operations) | P0 |
| F3.7 | Human Approval Workflow | Queue high-impact actions for supervisor approval with full context (reasoning trace, risk score, policy context) | P0 |
| F3.8 | Approval Escalation | Escalate to secondary approver if primary supervisor is unavailable beyond a configurable timeout | P1 |
| F3.9 | Sandbox Teardown & Cleanup | Automatically decommission sandbox environments after agent session ends, preserving forensic snapshots as needed | P1 |
| F3.10 | Sandbox Snapshot & Restore | Save and restore sandbox state for forensic replay, debugging, or resuming interrupted agent sessions (supported by E2B, Daytona) | P2 |

### 3.4 Traceability & Audit

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F4.1 | Reasoning Trace Capture | Capture full agent reasoning chain per action: prompt → model reasoning → tool calls → intermediate outputs → final action | P0 |
| F4.2 | Hallucination Snowball Detection | Identify cascade points where an early hallucination propagates through subsequent actions; surface to investigators | P1 |
| F4.3 | Immutable Audit Log | Append-only, cryptographically chained log of all events (actions, traces, policy evaluations, approvals, overrides) | P0 |
| F4.4 | Audit Log Search & Filtering | Search and filter audit logs by agent, supervisor, action type, risk level, time range, and outcome | P0 |
| F4.5 | Reasoning Trace Replay | Replay an agent's reasoning trace step-by-step to understand the decision chain leading to an outcome | P1 |
| F4.6 | Regulatory Export | Export audit logs and compliance evidence in formats suitable for EU AI Act submissions and regulatory audits | P2 |
| F4.7 | Tamper Evidence | Cryptographic proof (hash chaining, optionally Merkle trees) that audit logs have not been altered | P1 |

### 3.5 Compliance & Governance

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F5.1 | EU AI Act Compliance Mapping | Map Propolis controls to specific EU AI Act articles and requirements | P1 |
| F5.2 | Compliance Dashboard | Visual readiness assessment showing which regulatory requirements are met, partially met, or unmet | P1 |
| F5.3 | Policy Template Library | Pre-built policy templates for common regulatory frameworks (EU AI Act, NIST AI RMF, ISO 42001) | P2 |
| F5.4 | Supervisor Accountability Report | Generate reports showing which supervisors are accountable for which agents and their activity summaries | P1 |

### 3.6 Integration & API

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F6.1 | Agent SDK | TypeScript/Python SDK that wraps agent actions through Propolis verification and audit pipeline | P0 |
| F6.2 | SSE Event Stream | Real-time SSE feed of agent actions, verification results, approval requests, and anomaly alerts | P0 |
| F6.3 | REST API | Full REST API for policy management, agent registration, audit queries, and approval workflows | P0 |
| F6.4 | SSO/SAML Integration | Integrate with enterprise identity providers (Okta, Azure AD, etc.) for supervisor identity verification | P1 |
| F6.5 | Webhook Notifications | Push notifications for approval requests, anomaly alerts, and policy violations to Slack, PagerDuty, etc. | P1 |
| F6.6 | LLM-Agnostic Reasoning Capture | Capture reasoning traces regardless of underlying LLM provider (Claude, ChatGPT, OpenAI, open-source models) | P0 |

---

## 4. Workflows

### 4.1 Agent Onboarding Workflow

```
Developer registers agent → Propolis creates agent record
  → Developer assigns human supervisor → Supervisor verifies & acknowledges accountability
  → Propolis issues Blended Identity credential (signed, linked to supervisor)
  → Developer defines action scope & policies
  → Propolis provisions execution sandbox
  → Agent enters ACTIVE state, visible on Continuous Verification Dashboard
```

### 4.2 Continuous Verification Workflow (Per-Action)

```
Agent initiates action → SDK intercepts, sends to Propolis with Blended Identity
  → Policy Engine evaluates action against active policies
  → Behavioral Engine checks against baseline, assigns risk score
  → IF low-risk & policy-compliant → Allow action, log trace
  → IF high-risk OR policy-violation → Route to approval workflow
  → IF anomaly detected → Flag and route for review
  → All outcomes immutably logged to Audit Log
```

### 4.3 High-Impact Action Approval Workflow

```
Action classified as high-impact → Propolis queues action with full context
  → Supervisor receives approval request (via dashboard, SSE, webhook)
  → Supervisor reviews: reasoning trace, risk score, policy context, historical behavior
  → IF Approved → Action released to sandbox for execution, logged
  → IF Rejected → Action blocked, reason recorded, agent notified
  → IF No response within timeout → Escalate to secondary approver or auto-reject per policy
  → All decisions logged to Audit Log
```

### 4.4 Incident Investigation Workflow

```
Anomaly or incident detected → Investigator opens Audit Log
  → Search/filter by agent, time range, action type
  → Select suspicious action → Open Reasoning Trace Replay
  → Step through: prompt → reasoning → tool calls → intermediate outputs → final action
  → Identify hallucination cascade point (if present)
  → Document findings → Generate incident report
  → Update policies or sandbox constraints based on findings
```

### 4.5 Regulatory Compliance Workflow

```
Compliance officer opens Compliance Dashboard
  → Review EU AI Act readiness assessment
  → Identify gaps → Assign remediation tasks
  → Export audit logs for regulatory submission
  → Generate Supervisor Accountability Reports
  → Schedule recurring compliance reviews
```

---

## 5. Technical Architecture

### 5.1 Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | Next.js (App Router) | Server components, API routes, fast iteration, React ecosystem |
| Backend | Next.js API Routes | Unified codebase, deploy as monolith or split later |
| Database | Supabase (PostgreSQL) | Managed Postgres with real-time subscriptions, auth, row-level security |
| ORM | Drizzle | Lightweight, type-safe, migration support, minimal overhead |
| AI Provider | LLM-agnostic (Claude, OpenAI, etc.) | Provider flexibility, cost optimization, model-specific strengths |
| Real-Time | Server-Sent Events (SSE) | Agent action streams, approval requests, anomaly alerts |
| Sandbox | E2B (primary) / Firecracker / gVisor / Kata Containers / Daytona / Fargate / Cloud Run | Pluggable sandbox backend; E2B for fast integration, self-hosted Firecracker/gVisor for enterprise control |
| Egress Control | Envoy Proxy + AWS VPC / GCP Firewall | Deny-by-default egress; VPC-level baseline + application-level L7 filtering |
| Auth | Supabase Auth + SSO/SAML | Enterprise identity integration |

### 5.2 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Propolis Platform                        │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────┐ │
│  │  Dashboard    │  │  Agent SDK   │  │   Admin / Policy      │ │
│  │  (Next.js)    │  │  (TS/Python) │  │   Console (Next.js)   │ │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬────────────┘ │
│         │                  │                      │              │
│         └──────────────────┼──────────────────────┘              │
│                            │                                     │
│  ┌─────────────────────────▼──────────────────────────────────┐  │
│  │                    API Gateway (Next.js)                    │  │
│  └─────────────────────────┬──────────────────────────────────┘  │
│                            │                                     │
│  ┌─────────────┐  ┌───────▼───────┐  ┌────────────────────────┐ │
│  │  Blended     │  │   Policy      │  │   Audit & Trace        │ │
│  │  Identity    │  │   Engine      │  │   Service              │ │
│  │  Service     │  │               │  │                        │ │
│  └──────┬───────┘  └───────┬───────┘  └──────────┬─────────────┘ │
│         │                  │                      │                │
│  ┌──────▼──────────────────▼──────────────────────▼───────────┐  │
│  │              Supabase (PostgreSQL + Auth)                   │  │
│  │  ┌──────────┐ ┌──────────┐ ┌────────┐ ┌────────────────┐  │  │
│  │  │  Agents   │ │ Policies │ │ Audits │ │ Reasoning      │  │  │
│  │  │          │ │          │ │        │ │ Traces         │  │  │
│  │  └──────────┘ └──────────┘ └────────┘ └────────────────┘  │  │
│  └────────────────────────────────────────────────────────────┘  │
│                            │                                     │
│  ┌─────────────────────────▼──────────────────────────────────┐  │
│  │              Sandbox Orchestrator (Pluggable)              │  │
│  │  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐ │  │
│  │  │  E2B       │  │  Firecracker│  │  gVisor / Kata       │ │  │
│  │  │  (primary) │  │  (self-host)│  │  (self-host)         │ │  │
│  │  └────────────┘  └────────────┘  └──────────────────────┘ │  │
│  │  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐ │  │
│  │  │  Daytona   │  │  Fargate /  │  │  Envoy Egress        │ │  │
│  │  │  (managed) │  │  Cloud Run  │  │  Proxy               │ │  │
│  │  └────────────┘  └────────────┘  └──────────────────────┘ │  │
│  └────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.3 Key Data Models

```
Agent
  id, name, purpose, status, created_at
  → supervisor_id (→ User)
  → credential_id (→ AgentCredential)
  → sandbox_config_id (→ SandboxConfig)

AgentCredential
  id, agent_id, public_key, issued_at, expires_at, revoked_at
  → supervisor_signature

User (Supervisor)
  id, email, name, sso_provider, role
  → acknowledged_agents[]

SandboxConfig
  id, backend_type (e2b | firecracker | gvisor | kata | daytona | fargate | cloud_run)
  region, cpu_limit, memory_limit, timeout_seconds
  egress_allowlist[], filesystem_volumes[]
  snapshot_enabled (bool)

Policy
  id, name, version, rules (JSON), scope, created_at
  → agent_class_id (→ AgentClass)

Action
  id, agent_id, timestamp, action_type, risk_level
  → reasoning_trace_id (→ ReasoningTrace)
  → policy_evaluation_id (→ PolicyEvaluation)
  → approval_id (→ Approval, nullable)
  → outcome (allowed | blocked | pending)

ReasoningTrace
  id, action_id, prompt, model_response, tool_calls[]
  intermediate_outputs[], final_action
  → model_provider, model_version

AuditLog
  id, agent_id, action_id, event_type, timestamp
  payload (JSON), previous_hash, current_hash
  → immutable, append-only

Approval
  id, action_id, supervisor_id, status
  decision, reason, decided_at
  → escalation_id (nullable)
```

---

## 6. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| **Latency** | Policy evaluation adds < 50ms per action at P99 |
| **Availability** | 99.9% uptime for verification pipeline; agent actions queue locally if Propolis is unavailable |
| **Durability** | Audit logs are append-only and replicated; zero data loss tolerance for audit events |
| **Scalability** | Support 10,000+ concurrent agent sessions per deployment |
| **Security** | All data encrypted at rest and in transit; Blended Identity credentials signed with rotating keys |
| **Compliance** | SOC 2 Type II audit ready; EU AI Act Article mapping documented |

---

## 7. Success Metrics

| Metric | Target |
|--------|--------|
| Time-to-onboard a new agent | < 15 minutes |
| Mean time to detect anomaly | < 30 seconds from action |
| Policy evaluation latency (P99) | < 50ms |
| Audit log query time (complex filter) | < 2 seconds |
| Supervisor approval response time (median) | < 5 minutes |
| False positive rate on anomaly detection | < 10% |
| EU AI Act compliance coverage | ≥ 90% of applicable articles |

---

## 8. Phased Rollout

### Phase 1 — Foundation (MVP)
- Agent onboarding & Blended Identity issuance
- Declarative policy engine with real-time evaluation
- Reasoning trace capture (LLM-agnostic)
- Immutable audit log with search & filtering
- Core dashboard (agent status, verification, audit)
- REST API + SSE event stream
- High-impact action approval workflow

### Phase 2 — Hardening
- Behavioral baseline profiling & anomaly scoring
- Sandbox provisioning via pluggable backend (E2B primary, with backend abstraction layer for Firecracker/gVisor/Kata swap-in)
- Network egress policy enforcement (VPC-level + Envoy egress proxy)
- Hallucination snowball detection
- SSO/SAML integration
- Approval escalation workflows

### Phase 3 — Compliance & Scale
- EU AI Act compliance mapping & dashboard
- Regulatory export formats
- Policy template library
- Webhook notifications (Slack, PagerDuty)
- Prompt injection detection
- Tamper evidence (Merkle tree audit logs)
