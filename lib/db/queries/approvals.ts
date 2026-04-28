import { db } from "@/lib/db";
import { approvals, actions, users, approvalStatusEnum } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

type ApprovalStatus = (typeof approvalStatusEnum.enumValues)[number];

export async function getApprovalById(id: string) {
  const [approval] = await db.select().from(approvals).where(eq(approvals.id, id)).limit(1);
  return approval ?? null;
}

export async function getApprovalWithContext(id: string) {
  const result = await db
    .select({
      approval: approvals,
      action: actions,
      supervisor: users,
    })
    .from(approvals)
    .innerJoin(actions, eq(approvals.actionId, actions.id))
    .innerJoin(users, eq(approvals.supervisorId, users.id))
    .where(eq(approvals.id, id))
    .limit(1);

  if (result.length === 0) return null;

  return result[0];
}

export async function listApprovals(filters?: {
  supervisorId?: string;
  status?: ApprovalStatus;
}) {
  let query = db.select().from(approvals).$dynamic();

  const conditions = [];

  if (filters?.supervisorId) {
    conditions.push(eq(approvals.supervisorId, filters.supervisorId));
  }

  if (filters?.status) {
    conditions.push(eq(approvals.status, filters.status));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  return query.orderBy(approvals.createdAt);
}

export async function createApproval(data: typeof approvals.$inferInsert) {
  const [approval] = await db.insert(approvals).values(data).returning();
  return approval;
}

export async function approveAction(id: string, reason?: string) {
  const [approval] = await db
    .update(approvals)
    .set({
      status: "approved",
      decision: "approved",
      reason: reason ?? null,
      decidedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(approvals.id, id))
    .returning();
  return approval;
}

export async function rejectAction(id: string, reason?: string) {
  const [approval] = await db
    .update(approvals)
    .set({
      status: "rejected",
      decision: "rejected",
      reason: reason ?? null,
      decidedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(approvals.id, id))
    .returning();
  return approval;
}