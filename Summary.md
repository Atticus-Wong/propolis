# Summary of Project:

### Security, Governance, and the Enterprise Trust Layer

> The EU AI Act and other global regulations taking effect in 2026 have made "AI TRiSM" (Trust, Risk, and Security Management) a non-negotiable layer of the tech stack.3

**Enterprise Requirements for Production Agents**
- Organizations are hitting the brakes on unmonitored AI usage, requiring "continuous verification" rather than point-in-time checks.45
- Identity and Accountability: Every agent must have a "Blended Identity"—a verified agent identity linked to a human supervisor. This ensures that every action taken by an autonomous system is attributable to a person.21
- Deep Isolation (Sandboxing): Production agents must run in gVisor-backed sandboxes or microVMs with restricted network egress. Manual approval is mandatory for high-impact actions like database deletions.48
Auditability: Standard logs are insufficient. Enterprises require "traceability across every step," allowing humans to inspect the "why" behind an agent's failure to prevent "hallucination snowballing".19

## Tech stack I want to use:
- Supabase for the databasde
- Next JS for Frontend/backend
- Drizzle as a lightweight ORM
- Claude / ChatGPT / OpenAI / open to any LLM to power this application
- Supports SSE events for an AI agent being used
