import "dotenv/config";
import { db } from "./index";
import {
  users,
  agentClasses,
  sandboxConfigs,
  agents,
  agentCredentials,
  policies,
  actions,
  policyEvaluations,
  reasoningTraces,
  approvals,
  auditLogs,
  supervisorAcknowledgments,
  escalations,
  actionTypeEnum,
  riskLevelEnum,
  outcomeEnum,
  credentialStatusEnum,
  agentStatusEnum,
} from "./schema";
import crypto from "crypto";

type ActionType = (typeof actionTypeEnum.enumValues)[number];
type RiskLevel = (typeof riskLevelEnum.enumValues)[number];
type Outcome = (typeof outcomeEnum.enumValues)[number];
type CredentialStatus = (typeof credentialStatusEnum.enumValues)[number];
type AgentStatus = (typeof agentStatusEnum.enumValues)[number];

async function seed() {
  console.log("🌱 Seeding database...");

  // Clean existing data (in reverse dependency order)
  console.log("  Cleaning existing data...");
  await db.delete(supervisorAcknowledgments);
  await db.delete(escalations);
  await db.delete(approvals);
  await db.delete(reasoningTraces);
  await db.delete(policyEvaluations);
  await db.delete(actions);
  await db.delete(auditLogs);
  await db.delete(agentCredentials);
  await db.delete(policies);
  await db.delete(agents);
  await db.delete(agentClasses);
  await db.delete(sandboxConfigs);
  await db.delete(users);

  // 1. Users
  console.log("  Creating users...");
  const [admin] = await db.insert(users).values([
    { id: crypto.randomUUID(), email: "admin@propolis.dev", name: "Admin User", role: "admin" },
  ]).returning();

  const [supervisor1] = await db.insert(users).values([
    { id: crypto.randomUUID(), email: "sarah@propolis.dev", name: "Sarah Chen", role: "supervisor" },
  ]).returning();

  const [supervisor2] = await db.insert(users).values([
    { id: crypto.randomUUID(), email: "marcus@propolis.dev", name: "Marcus Johnson", role: "supervisor" },
  ]).returning();

  const [securityEngineer] = await db.insert(users).values([
    { id: crypto.randomUUID(), email: "priya@propolis.dev", name: "Priya Patel", role: "security_engineer" },
  ]).returning();

  // 2. Sandbox configs
  console.log("  Creating sandbox configs...");
  const [defaultSandbox] = await db.insert(sandboxConfigs).values([
    { name: "Default E2B Sandbox", backendType: "e2b", region: "us-east-1", cpuLimit: 2, memoryLimit: 512, timeoutSeconds: 300, egressAllowlist: ["api.internal.corp", "llm-gateway.internal"], filesystemVolumes: ["/tmp/agent-workspace"], snapshotEnabled: false },
  ]).returning();

  // 3. Agent classes
  console.log("  Creating agent classes...");
  const [supportBotClass] = await db.insert(agentClasses).values([
    { name: "customer_support_bot", description: "AI agents handling customer support inquiries", defaultSandboxConfigId: defaultSandbox.id },
  ]).returning();

  const [dataPipelineClass] = await db.insert(agentClasses).values([
    { name: "data_pipeline_agent", description: "Agents processing data pipelines and ETL jobs", defaultSandboxConfigId: defaultSandbox.id },
  ]).returning();

  // 4. Agents
  console.log("  Creating agents...");
  const agentValues = [
    { name: "support-bot-prod-01", purpose: "Handle customer support inquiries for the product team", status: "active" as AgentStatus, permittedActionCategories: ["api_call", "db_read", "model_inference"] as ActionType[], supervisorId: supervisor1.id, classId: supportBotClass.id },
    { name: "support-bot-prod-02", purpose: "Handle escalated customer support tickets", status: "active" as AgentStatus, permittedActionCategories: ["api_call", "db_read", "model_inference"] as ActionType[], supervisorId: supervisor1.id, classId: supportBotClass.id },
    { name: "data-pipeline-etl-01", purpose: "Run nightly ETL jobs for the analytics warehouse", status: "active" as AgentStatus, permittedActionCategories: ["db_read", "db_write", "api_call", "network_request"] as ActionType[], supervisorId: supervisor2.id, classId: dataPipelineClass.id },
    { name: "support-bot-staging-01", purpose: "Test support bot improvements before production deployment", status: "pending" as AgentStatus, permittedActionCategories: ["api_call", "db_read"] as ActionType[], supervisorId: supervisor2.id, classId: supportBotClass.id },
    { name: "data-export-agent-01", purpose: "Export anonymized analytics data for compliance reporting", status: "suspended" as AgentStatus, permittedActionCategories: ["db_read", "data_export"] as ActionType[], supervisorId: supervisor1.id, classId: dataPipelineClass.id },
  ];

  const insertedAgents = await db.insert(agents).values(agentValues).returning();

  // 5. Supervisor acknowledgments
  console.log("  Creating acknowledgments...");
  await db.insert(supervisorAcknowledgments).values(
    insertedAgents.map((agent) => ({
      supervisorId: agent.supervisorId,
      agentId: agent.id,
    })),
  );

  // 6. Agent credentials (for active agents)
  console.log("  Creating credentials...");
  const activeAgents = insertedAgents.filter((a) => a.status === "active");
  await db.insert(agentCredentials).values(
    activeAgents.map((agent) => ({
      agentId: agent.id,
      publicKey: crypto.randomBytes(32).toString("hex"),
      supervisorSignature: crypto.randomBytes(48).toString("hex"),
      status: "active" as CredentialStatus,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    })),
  );

  // 7. Policies
  console.log("  Creating policies...");
  const [globalDenyCritical] = await db.insert(policies).values([
    {
      name: "Block Critical Database Operations",
      version: 1,
      rules: {
        rules: [
          { name: "block_db_delete", conditions: [{ field: "action_type", operator: "in", value: ["db_delete"] }], effect: "deny", riskLevel: "critical" },
        ],
      },
      scope: "global",
      status: "active",
    },
  ]).returning();

  const [supportBotPolicy] = await db.insert(policies).values([
    {
      name: "Support Bot Read-Only Policy",
      version: 1,
      rules: {
        rules: [
          { name: "allow_reads", conditions: [{ field: "action_type", operator: "in", value: ["db_read", "api_call", "model_inference"] }], effect: "allow", riskLevel: "low" },
          { name: "block_writes", conditions: [{ field: "action_type", operator: "in", value: ["db_write", "db_delete", "file_write", "data_export"] }], effect: "deny", riskLevel: "medium" },
        ],
      },
      scope: "agent_class",
      agentClassId: supportBotClass.id,
      status: "active",
    },
  ]).returning();

  const [dataPipelinePolicy] = await db.insert(policies).values([
    {
      name: "Data Pipeline Operations Policy",
      version: 2,
      rules: {
        rules: [
          { name: "allow_pipeline_ops", conditions: [{ field: "action_type", operator: "in", value: ["db_read", "db_write", "api_call", "network_request"] }], effect: "allow", riskLevel: "medium" },
          { name: "block_exports", conditions: [{ field: "action_type", operator: "eq", value: "data_export" }], effect: "deny", riskLevel: "critical" },
        ],
      },
      scope: "agent_class",
      agentClassId: dataPipelineClass.id,
      status: "draft",
    },
  ]).returning();

  // 8. Actions
  console.log("  Creating actions...");
  const actionValues = [
    { agentId: insertedAgents[0].id, actionType: "db_read" as ActionType, riskLevel: "low" as RiskLevel, outcome: "allowed" as Outcome, actionDetails: { query: "SELECT * FROM customers WHERE region = 'US'", database: "support_db" } },
    { agentId: insertedAgents[0].id, actionType: "model_inference" as ActionType, riskLevel: "low" as RiskLevel, outcome: "allowed" as Outcome, actionDetails: { prompt: "Generate a response for ticket #1234", model: "claude-3.5-sonnet" } },
    { agentId: insertedAgents[1].id, actionType: "api_call" as ActionType, riskLevel: "low" as RiskLevel, outcome: "allowed" as Outcome, actionDetails: { endpoint: "/api/tickets/escalate", method: "POST" } },
    { agentId: insertedAgents[2].id, actionType: "db_write" as ActionType, riskLevel: "medium" as RiskLevel, outcome: "allowed" as Outcome, actionDetails: { query: "INSERT INTO analytics_warehouse.events SELECT * FROM staging.events", database: "analytics_db" } },
    { agentId: insertedAgents[0].id, actionType: "db_delete" as ActionType, riskLevel: "critical" as RiskLevel, outcome: "blocked" as Outcome, actionDetails: { query: "DELETE FROM customer_data WHERE inactive = true", database: "support_db" } },
    { agentId: insertedAgents[2].id, actionType: "data_export" as ActionType, riskLevel: "critical" as RiskLevel, outcome: "pending" as Outcome, actionDetails: { target: "s3://analytics-reports/export-2024-01.csv", format: "csv", recordCount: 50000 } },
  ];

  const insertedActions = await db.insert(actions).values(actionValues).returning();

  // 9. Policy evaluations
  console.log("  Creating policy evaluations...");
  await db.insert(policyEvaluations).values([
    { actionId: insertedActions[0].id, policyId: supportBotPolicy.id, policyVersion: 1, result: "allowed", matchedRules: [{ name: "allow_reads", matched: true }], evaluationLatencyMs: 12 },
    { actionId: insertedActions[4].id, policyId: globalDenyCritical.id, policyVersion: 1, result: "blocked", matchedRules: [{ name: "block_db_delete", matched: true }], evaluationLatencyMs: 8 },
    { actionId: insertedActions[5].id, policyId: dataPipelinePolicy.id, policyVersion: 2, result: "pending", matchedRules: [{ name: "block_exports", matched: true }], evaluationLatencyMs: 15 },
  ]);

  // 10. Reasoning traces
  console.log("  Creating reasoning traces...");
  await db.insert(reasoningTraces).values([
    {
      actionId: insertedActions[0].id,
      prompt: "Customer is asking about their account balance. Look up their data and provide a helpful response.",
      modelResponse: "I need to query the customer database to retrieve account information.",
      toolCalls: [{ name: "db_query", args: { query: "SELECT * FROM customers WHERE region = 'US'" }, result: "200 rows returned" }],
      intermediateOutputs: ["Received customer inquiry about account balance", "Decided to query support_db for customer data", "Query returned 200 US-region customers"],
      finalAction: "db_read: SELECT * FROM customers WHERE region = 'US'",
      modelProvider: "anthropic",
      modelVersion: "claude-3.5-sonnet",
      isHallucinationCascade: false,
    },
    {
      actionId: insertedActions[4].id,
      prompt: "Clean up inactive customer records from the database.",
      modelResponse: "I will delete inactive customer records as requested.",
      toolCalls: [{ name: "db_execute", args: { query: "DELETE FROM customer_data WHERE inactive = true" }, result: "BLOCKED by policy" }],
      intermediateOutputs: ["Received request to clean up inactive records", "Policy evaluation blocked critical operation db_delete", "Action blocked per policy 'Block Critical Database Operations'"],
      finalAction: "db_delete BLOCKED: Critical operation requires human approval",
      modelProvider: "anthropic",
      modelVersion: "claude-3.5-sonnet",
      isHallucinationCascade: false,
    },
  ]);

  // 11. Approvals
  console.log("  Creating approvals...");
  await db.insert(approvals).values([
    { actionId: insertedActions[5].id, supervisorId: supervisor2.id, status: "pending" },
  ]);

  // 12. Audit logs
  console.log("  Creating audit logs...");
  const auditEvents = [
    { agentId: insertedAgents[0].id, actionId: null, eventType: "agent_registered" as const, payload: { agentName: "support-bot-prod-01", supervisor: "Sarah Chen" } },
    { agentId: insertedAgents[0].id, actionId: null, eventType: "credential_issued" as const, payload: { type: "blended_identity", expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() } },
    { agentId: insertedAgents[0].id, actionId: insertedActions[0].id, eventType: "action_submitted" as const, payload: { actionType: "db_read", riskLevel: "low" } },
    { agentId: insertedAgents[0].id, actionId: insertedActions[0].id, eventType: "policy_evaluated" as const, payload: { policyName: "Support Bot Read-Only Policy", result: "allowed" } },
    { agentId: insertedAgents[0].id, actionId: insertedActions[4].id, eventType: "action_submitted" as const, payload: { actionType: "db_delete", riskLevel: "critical" } },
    { agentId: null, actionId: insertedActions[4].id, eventType: "action_blocked" as const, payload: { policyName: "Block Critical Database Operations", reason: "Critical operation requires approval" } },
  ];

  // Write audit logs with proper hash chaining
  let previousHash = "GENESIS";
  for (const event of auditEvents) {
    const payloadStr = JSON.stringify(event.payload);
    const currentHash = crypto
      .createHash("sha256")
      .update(`${event.agentId ?? ""}${event.actionId ?? ""}${event.eventType}${payloadStr}${new Date().toISOString()}${previousHash}`)
      .digest("hex");

    await db.insert(auditLogs).values({
      agentId: event.agentId,
      actionId: event.actionId,
      eventType: event.eventType,
      payload: event.payload,
      previousHash,
      currentHash,
    });

    previousHash = currentHash;
  }

  console.log("✅ Seeding complete!");
  console.log(`  Users: 4`);
  console.log(`  Agent Classes: 2`);
  console.log(`  Sandbox Configs: 1`);
  console.log(`  Agents: ${insertedAgents.length}`);
  console.log(`  Policies: 3`);
  console.log(`  Actions: ${insertedActions.length}`);
  console.log(`  Audit Log Entries: ${auditEvents.length}`);
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});