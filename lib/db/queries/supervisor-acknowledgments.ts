import { db } from "@/lib/db";
import { supervisorAcknowledgments } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function acknowledgeAgent(supervisorId: string, agentId: string) {
  const [ack] = await db
    .insert(supervisorAcknowledgments)
    .values({
      supervisorId,
      agentId,
    })
    .returning();
  return ack;
}

export async function hasAcknowledged(supervisorId: string, agentId: string) {
  const [ack] = await db
    .select()
    .from(supervisorAcknowledgments)
    .where(
      and(
        eq(supervisorAcknowledgments.supervisorId, supervisorId),
        eq(supervisorAcknowledgments.agentId, agentId),
      ),
    )
    .limit(1);
  return !!ack;
}