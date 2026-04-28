import { db } from "@/lib/db";
import { agentClasses } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function getAgentClassById(id: string) {
  const [agentClass] = await db.select().from(agentClasses).where(eq(agentClasses.id, id)).limit(1);
  return agentClass ?? null;
}

export async function listAgentClasses() {
  return db.select().from(agentClasses).orderBy(agentClasses.name);
}

export async function createAgentClass(data: typeof agentClasses.$inferInsert) {
  const [agentClass] = await db.insert(agentClasses).values(data).returning();
  return agentClass;
}

export async function updateAgentClass(id: string, data: Partial<typeof agentClasses.$inferInsert>) {
  const [agentClass] = await db
    .update(agentClasses)
    .set(data)
    .where(eq(agentClasses.id, id))
    .returning();
  return agentClass;
}