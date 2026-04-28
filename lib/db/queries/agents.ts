import { db } from "@/lib/db";
import { agents, agentCredentials, agentClasses, users, agentStatusEnum } from "@/lib/db/schema";
import { eq, and, ilike, or, sql } from "drizzle-orm";

type AgentStatus = (typeof agentStatusEnum.enumValues)[number];

export async function getAgentById(id: string) {
  const [agent] = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
  return agent ?? null;
}

export async function getAgentWithRelations(id: string) {
  const result = await db
    .select({
      agent: agents,
      supervisor: users,
      agentClass: agentClasses,
    })
    .from(agents)
    .leftJoin(users, eq(agents.supervisorId, users.id))
    .leftJoin(agentClasses, eq(agents.classId, agentClasses.id))
    .where(eq(agents.id, id))
    .limit(1);

  if (result.length === 0) return null;

  const { agent, supervisor, agentClass: agentClass_ } = result[0];
  if (!agent) return null;

  const credentials = await db
    .select()
    .from(agentCredentials)
    .where(eq(agentCredentials.agentId, agent.id));

  return { ...agent, supervisor, agentClass: agentClass_, credentials };
}

export async function listAgents(filters?: {
  status?: AgentStatus;
  supervisorId?: string;
  search?: string;
}) {
  let query = db.select().from(agents).$dynamic();

  const conditions = [];

  if (filters?.status) {
    conditions.push(eq(agents.status, filters.status));
  }

  if (filters?.supervisorId) {
    conditions.push(eq(agents.supervisorId, filters.supervisorId));
  }

  if (filters?.search) {
    conditions.push(
      or(
        ilike(agents.name, `%${filters.search}%`),
        ilike(agents.purpose, `%${filters.search}%`),
      )!,
    );
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  return query.orderBy(agents.createdAt);
}

export async function createAgent(data: typeof agents.$inferInsert) {
  const [agent] = await db.insert(agents).values(data).returning();
  return agent;
}

export async function updateAgent(id: string, data: Partial<typeof agents.$inferInsert>) {
  const [agent] = await db
    .update(agents)
    .set({ ...data, updatedAt: sql`now()` })
    .where(eq(agents.id, id))
    .returning();
  return agent;
}

export async function decommissionAgent(id: string) {
  return updateAgent(id, { status: "decommissioned" });
}

export async function activateAgent(id: string) {
  return updateAgent(id, { status: "active" });
}

export async function suspendAgent(id: string) {
  return updateAgent(id, { status: "suspended" });
}