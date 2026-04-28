import { db } from "@/lib/db";
import { reasoningTraces, actions } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function getTraceById(id: string) {
  const [trace] = await db
    .select()
    .from(reasoningTraces)
    .where(eq(reasoningTraces.id, id))
    .limit(1);
  return trace ?? null;
}

export async function getTracesForAgent(agentId: string, limit = 20, offset = 0) {
  return db
    .select({
      trace: reasoningTraces,
    })
    .from(reasoningTraces)
    .innerJoin(actions, eq(reasoningTraces.actionId, actions.id))
    .where(eq(actions.agentId, agentId))
    .orderBy(desc(reasoningTraces.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getTracesByActionId(actionId: string) {
  return db
    .select()
    .from(reasoningTraces)
    .where(eq(reasoningTraces.actionId, actionId));
}

export async function createTrace(data: typeof reasoningTraces.$inferInsert) {
  const [trace] = await db.insert(reasoningTraces).values(data).returning();
  return trace;
}