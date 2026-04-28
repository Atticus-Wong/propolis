import { db } from "@/lib/db";
import { agentCredentials } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function getActiveCredentialForAgent(agentId: string) {
  const [cred] = await db
    .select()
    .from(agentCredentials)
    .where(
      and(
        eq(agentCredentials.agentId, agentId),
        eq(agentCredentials.status, "active"),
      ),
    )
    .limit(1);
  return cred ?? null;
}

export async function getCredentialsForAgent(agentId: string) {
  return db
    .select()
    .from(agentCredentials)
    .where(eq(agentCredentials.agentId, agentId))
    .orderBy(agentCredentials.issuedAt);
}

export async function createCredential(data: typeof agentCredentials.$inferInsert) {
  const [cred] = await db.insert(agentCredentials).values(data).returning();
  return cred;
}

export async function revokeCredential(id: string) {
  const [cred] = await db
    .update(agentCredentials)
    .set({ status: "revoked", revokedAt: new Date() })
    .where(eq(agentCredentials.id, id))
    .returning();
  return cred;
}

export async function rotateCredential(agentId: string, newCredentialData: typeof agentCredentials.$inferInsert) {
  return db.transaction(async (tx) => {
    const oldCreds = await tx
      .select()
      .from(agentCredentials)
      .where(
        and(
          eq(agentCredentials.agentId, agentId),
          eq(agentCredentials.status, "active"),
        ),
      );

    for (const old of oldCreds) {
      await tx
        .update(agentCredentials)
        .set({ status: "expired" })
        .where(eq(agentCredentials.id, old.id));
    }

    const [newCred] = await tx.insert(agentCredentials).values(newCredentialData).returning();
    return newCred;
  });
}