import { db } from "@/lib/db";
import { auditLogs, auditEventTypeEnum } from "@/lib/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import crypto from "crypto";

type AuditEventType = (typeof auditEventTypeEnum.enumValues)[number];

export async function getAuditEntryById(id: string) {
  const [entry] = await db.select().from(auditLogs).where(eq(auditLogs.id, id)).limit(1);
  return entry ?? null;
}

export async function listAuditLogs(filters?: {
  agentId?: string;
  eventType?: AuditEventType;
  from?: Date;
  to?: Date;
  limit?: number;
  offset?: number;
}) {
  let query = db.select().from(auditLogs).$dynamic();

  const conditions = [];

  if (filters?.agentId) {
    conditions.push(eq(auditLogs.agentId, filters.agentId));
  }

  if (filters?.eventType) {
    conditions.push(eq(auditLogs.eventType, filters.eventType));
  }

  if (filters?.from) {
    conditions.push(sql`${auditLogs.timestamp} >= ${filters.from}`);
  }

  if (filters?.to) {
    conditions.push(sql`${auditLogs.timestamp} <= ${filters.to}`);
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  const limit = filters?.limit ?? 50;
  const offset = filters?.offset ?? 0;

  return query.orderBy(desc(auditLogs.timestamp)).limit(limit).offset(offset);
}

export async function writeAuditEvent(data: {
  agentId?: string;
  actionId?: string;
  eventType: AuditEventType;
  payload: Record<string, unknown>;
}) {
  // Get the last audit entry to chain the hash
  const [lastEntry] = await db
    .select({ currentHash: auditLogs.currentHash })
    .from(auditLogs)
    .orderBy(desc(auditLogs.timestamp))
    .limit(1);

  const previousHash = lastEntry?.currentHash ?? "GENESIS";

  // Compute current hash
  const payloadStr = JSON.stringify(data.payload);
  const currentHash = crypto
    .createHash("sha256")
    .update(`${data.agentId ?? ""}${data.actionId ?? ""}${data.eventType}${payloadStr}${data.agentId ?? "system"}${new Date().toISOString()}${previousHash}`)
    .digest("hex");

  const [entry] = await db
    .insert(auditLogs)
    .values({
      agentId: data.agentId,
      actionId: data.actionId,
      eventType: data.eventType,
      payload: data.payload,
      previousHash,
      currentHash,
    })
    .returning();

  return entry;
}

export async function verifyAuditChain() {
  const entries = await db
    .select()
    .from(auditLogs)
    .orderBy(auditLogs.timestamp);

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const expectedPrevious = i === 0 ? "GENESIS" : entries[i - 1].currentHash;

    if (entry.previousHash !== expectedPrevious) {
      return {
        valid: false,
        brokenAt: entry.id,
        expectedPrevious,
        actualPrevious: entry.previousHash,
      };
    }
  }

  return { valid: true, totalEntries: entries.length };
}