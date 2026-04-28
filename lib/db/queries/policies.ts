import { db } from "@/lib/db";
import { policies, agentClasses, policyScopeEnum, policyStatusEnum } from "@/lib/db/schema";
import { eq, and, ilike, sql } from "drizzle-orm";

type PolicyScope = (typeof policyScopeEnum.enumValues)[number];
type PolicyStatus = (typeof policyStatusEnum.enumValues)[number];

export async function getPolicyById(id: string) {
  const [policy] = await db.select().from(policies).where(eq(policies.id, id)).limit(1);
  return policy ?? null;
}

export async function getPolicyWithClass(id: string) {
  const result = await db
    .select({
      policy: policies,
      agentClass: agentClasses,
    })
    .from(policies)
    .leftJoin(agentClasses, eq(policies.agentClassId, agentClasses.id))
    .where(eq(policies.id, id))
    .limit(1);

  if (result.length === 0) return null;

  const { policy, agentClass } = result[0];
  if (!policy) return null;

  return { ...policy, agentClass };
}

export async function listPolicies(filters?: {
  scope?: PolicyScope;
  status?: PolicyStatus;
  search?: string;
}) {
  let query = db.select().from(policies).$dynamic();

  const conditions = [];

  if (filters?.status) {
    conditions.push(eq(policies.status, filters.status));
  }

  if (filters?.scope) {
    conditions.push(eq(policies.scope, filters.scope));
  }

  if (filters?.search) {
    conditions.push(ilike(policies.name, `%${filters.search}%`));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  return query.orderBy(policies.createdAt);
}

export async function getActivePolicies() {
  return db
    .select()
    .from(policies)
    .where(eq(policies.status, "active"))
    .orderBy(policies.createdAt);
}

export async function createPolicy(data: typeof policies.$inferInsert) {
  const [policy] = await db.insert(policies).values(data).returning();
  return policy;
}

export async function updatePolicy(id: string, data: Partial<typeof policies.$inferInsert>) {
  const [policy] = await db
    .update(policies)
    .set({ ...data, updatedAt: sql`now()` })
    .where(eq(policies.id, id))
    .returning();
  return policy;
}

export async function activatePolicy(id: string) {
  return updatePolicy(id, { status: "active" });
}

export async function archivePolicy(id: string) {
  return updatePolicy(id, { status: "archived" });
}