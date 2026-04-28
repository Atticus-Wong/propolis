import { db } from "@/lib/db";
import { actions, reasoningTraces, policyEvaluations, actionTypeEnum, outcomeEnum, riskLevelEnum } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";

type ActionType = (typeof actionTypeEnum.enumValues)[number];
type Outcome = (typeof outcomeEnum.enumValues)[number];
type RiskLevel = (typeof riskLevelEnum.enumValues)[number];

export async function getActionById(id: string) {
  const [action] = await db.select().from(actions).where(eq(actions.id, id)).limit(1);
  return action ?? null;
}

export async function getActionWithDetails(id: string) {
  const [action] = await db.select().from(actions).where(eq(actions.id, id)).limit(1);
  if (!action) return null;

  const traces = await db
    .select()
    .from(reasoningTraces)
    .where(eq(reasoningTraces.actionId, id));

  const evals = await db
    .select()
    .from(policyEvaluations)
    .where(eq(policyEvaluations.actionId, id));

  return { ...action, traces, policyEvaluations: evals };
}

export async function listActions(filters?: {
  agentId?: string;
  actionType?: ActionType;
  outcome?: Outcome;
  riskLevel?: RiskLevel;
  limit?: number;
  offset?: number;
}) {
  let query = db.select().from(actions).$dynamic();

  const conditions = [];

  if (filters?.agentId) {
    conditions.push(eq(actions.agentId, filters.agentId));
  }

  if (filters?.actionType) {
    conditions.push(eq(actions.actionType, filters.actionType));
  }

  if (filters?.outcome) {
    conditions.push(eq(actions.outcome, filters.outcome));
  }

  if (filters?.riskLevel) {
    conditions.push(eq(actions.riskLevel, filters.riskLevel));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  const limit = filters?.limit ?? 50;
  const offset = filters?.offset ?? 0;

  return query.orderBy(desc(actions.timestamp)).limit(limit).offset(offset);
}

export async function createAction(data: typeof actions.$inferInsert) {
  const [action] = await db.insert(actions).values(data).returning();
  return action;
}

export async function updateActionOutcome(id: string, outcome: Outcome) {
  const [action] = await db
    .update(actions)
    .set({ outcome })
    .where(eq(actions.id, id))
    .returning();
  return action;
}