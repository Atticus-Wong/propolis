import {
  Shield,
  Fingerprint,
  ScanSearch,
  FileSearch,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Lock,
  Activity,
  ChevronRight,
  Hexagon,
} from "lucide-react";

function HexIcon({ className }: { className?: string }) {
  return (
    <Hexagon className={className} />
  );
}

function Nav() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <HexIcon className="size-5 text-primary" />
          <span className="font-semibold text-foreground tracking-tight">
            Propolis
          </span>
        </div>
        <div className="hidden items-center gap-6 md:flex">
          <a href="#pillars" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Pillars
          </a>
          <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            How It Works
          </a>
          <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Features
          </a>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Request Access
            <ChevronRight className="size-3" />
          </a>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden pt-14">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 size-[600px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-1/3 left-1/4 size-[300px] rounded-full bg-accent/5 blur-3xl" />
      </div>
      <div className="mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center lg:py-32">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1">
          <AlertTriangle className="size-3 text-accent" />
          <span className="font-mono text-xs tracking-wide text-accent">
            EU AI Act enforcement begins 2026
          </span>
        </div>
        <h1 className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Seal trust in your{" "}
          <span className="text-primary">AI agents</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Propolis is the governance layer between your AI agents and production.
          Continuous verification, blended identity, deep isolation, and full
          auditability — so no agent acts unaccountably.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <a
            href="#contact"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Request Early Access
            <ArrowRight className="size-4" />
          </a>
          <a
            href="#pillars"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Explore the Platform
          </a>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-8 text-center sm:gap-12">
          <div>
            <p className="text-2xl font-bold text-foreground">&lt;50ms</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Policy evaluation latency
            </p>
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">10,000+</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Concurrent agent sessions
            </p>
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">100%</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Audit trail immutability
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Problem() {
  const gaps = [
    {
      icon: Eye,
      title: "Accountability Gap",
      description:
        "Autonomous agents act without traceable attribution to a human supervisor. When things go wrong, nobody is responsible.",
    },
    {
      icon: AlertTriangle,
      title: "Containment Gap",
      description:
        "Agents operate with broad permissions and unrestricted network access, creating blast radius risks organizations cannot tolerate.",
    },
    {
      icon: FileSearch,
      title: "Auditability Gap",
      description:
        "Standard logs capture what happened but not why — impossible to diagnose hallucination snowballing or cascading failures.",
    },
  ];

  return (
    <section className="border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
            The Problem
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Three critical gaps in AI governance
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            These gaps are no longer just operational risks — they are{" "}
            <span className="font-medium text-foreground">
              regulatory violations
            </span>{" "}
            under the EU AI Act and similar frameworks.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {gaps.map((gap) => (
            <div
              key={gap.title}
              className="rounded-lg border border-border bg-card p-6 transition-shadow hover:shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)]"
            >
              <div className="flex size-9 items-center justify-center rounded-md bg-destructive/10">
                <gap.icon className="size-4 text-destructive" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {gap.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {gap.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pillars() {
  const pillars = [
    {
      icon: Fingerprint,
      title: "Blended Identity & Accountability",
      description:
        "Every agent carries a cryptographically verified identity linked to its human supervisor. Full traceability from outcome back to the responsible person.",
      items: [
        "Agent credential issuance & lifecycle",
        "SSO/SAML supervisor verification",
        "Action attribution on every execution",
      ],
    },
    {
      icon: ScanSearch,
      title: "Continuous Verification",
      description:
        "Replace point-in-time compliance checks with runtime evaluation that monitors agent behavior and enforces policy at every execution boundary.",
      items: [
        "Declarative policy engine (YAML/JSON)",
        "Behavioral baseline profiling",
        "Real-time anomaly scoring",
      ],
    },
    {
      icon: Lock,
      title: "Deep Isolation & Sandboxing",
      description:
        "Agents execute within hardened isolation boundaries that limit blast radius and enforce least privilege. Deny-by-default network, filesystem, and compute controls.",
      items: [
        "Pluggable sandbox backends (E2B, Firecracker, gVisor)",
        "Deny-by-default egress policy",
        "High-impact action approval queues",
      ],
    },
    {
      icon: FileSearch,
      title: "Traceability & Audit",
      description:
        "Step-by-step reasoning traces capture why agents act — not just what they did. Immutable, cryptographically chained logs for regulatory submissions.",
      items: [
        "Full reasoning trace capture",
        "Hallucination snowball detection",
        "Tamper-evident audit logs",
      ],
    },
  ];

  return (
    <section id="pillars" className="bg-background">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-primary">
            Four Pillars
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            The trust layer your AI agents need
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Propolis enforces continuous verification, blended identity, deep
            isolation, and full auditability for every autonomous agent.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-lg border border-border bg-card p-6 transition-shadow hover:shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)]"
            >
              <div className="flex size-9 items-center justify-center rounded-md bg-primary/10">
                <pillar.icon className="size-4 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
              <ul className="mt-4 space-y-2">
                {pillar.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Register & Onboard",
      description:
        "Register agents with purpose, action scope, and an assigned human supervisor. Propolis issues a Blended Identity credential — cryptographically linking each agent to its accountable person.",
      icon: Fingerprint,
    },
    {
      step: "02",
      title: "Define Policies",
      description:
        "Write declarative governance policies that specify what agents can do, under what conditions, and with what constraints. Policies are evaluated per-action, not per-deployment.",
      icon: Shield,
    },
    {
      step: "03",
      title: "Verify Every Action",
      description:
        "Every agent action passes through a verification gate. Low-risk actions proceed automatically. High-risk actions are held for human approval. All outcomes are immutably logged.",
      icon: Activity,
    },
    {
      step: "04",
      title: "Investigate & Audit",
      description:
        "When incidents occur, replay the full reasoning trace. Detect hallucination cascades. Search immutable audit logs. Export compliance evidence for regulators.",
      icon: FileSearch,
    },
  ];

  return (
    <section id="how-it-works" className="border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
            How It Works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            From onboarding to audit in four steps
          </h2>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <div key={step.step} className="relative">
              {i < steps.length - 1 && (
                <div className="absolute top-10 left-1/2 hidden h-px w-full bg-border lg:block" />
              )}
              <div className="relative">
                <div className="flex size-10 items-center justify-center rounded-md bg-primary/10">
                  <step.icon className="size-5 text-primary" />
                </div>
                <p className="mt-4 font-mono text-xs font-medium text-muted-foreground">
                  {step.step}
                </p>
                <h3 className="mt-1 text-base font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: Lock,
      title: "Pluggable Sandboxing",
      description:
        "E2B, Firecracker, gVisor, Kata Containers — choose the isolation depth that matches your risk posture. Swap backends without application changes.",
    },
    {
      icon: Activity,
      title: "Real-Time Verification Dashboard",
      description:
        "Monitor all active agents, verification status, flagged actions, and policy compliance posture — in real time.",
    },
    {
      icon: ScanSearch,
      title: "Hallucination Detection",
      description:
        "Detect when early hallucinations cascade into increasingly confident but wrong downstream actions. Surface cascade points to investigators.",
    },
    {
      icon: Shield,
      title: "High-Impact Approval Queues",
      description:
        "Actions classified as high-impact require manual supervisor approval with full context: reasoning trace, risk score, and policy details.",
    },
    {
      icon: Fingerprint,
      title: "Agent SDK (TS & Python)",
      description:
        "Wrap agent actions through the Propolis verification and audit pipeline with a single SDK call. LLM-agnostic reasoning capture.",
    },
    {
      icon: FileSearch,
      title: "Regulatory Export",
      description:
        "Export audit logs and compliance evidence in formats ready for EU AI Act submissions, NIST AI RMF, and ISO 42001 audits.",
    },
  ];

  return (
    <section id="features" className="bg-background">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-primary">
            Capabilities
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Built for security engineers and compliance teams
          </h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-lg border border-border bg-card p-6 transition-shadow hover:shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)]"
            >
              <feature.icon className="size-5 text-accent" />
              <h3 className="mt-3 text-base font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section id="contact" className="border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-xl text-center">
          <HexIcon className="mx-auto size-8 text-primary" />
          <h2 className="mt-6 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            No agent touches production without Propolis
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            EU AI Act enforcement is coming. Get ahead with continuous
            verification, blended identity, and immutable audit trails.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <a
              href="#"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Request Early Access
              <ArrowRight className="size-4" />
            </a>
            <a
              href="#"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Read the Documentation
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <HexIcon className="size-4 text-primary" />
            <span className="text-sm font-medium text-foreground">
              Propolis
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Propolis. AI Trust, Risk &amp; Security Management.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Nav />
      <Hero />
      <Problem />
      <Pillars />
      <HowItWorks />
      <Features />
      <CTA />
      <Footer />
    </div>
  );
}