import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "./index";
import {
  conversations,
  messages,
  usageLogs,
  users,
} from "./schema";

export async function getUserById(userId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  return user;
}

export async function listConversations(userId: string) {
  return db
    .select({
      id: conversations.id,
      title: conversations.title,
      model: conversations.model,
      updatedAt: conversations.updatedAt,
    })
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt))
    .limit(100);
}

export async function getConversation(id: string, userId: string) {
  const [conv] = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)));
  return conv;
}

export async function getConversationMessages(
  conversationId: string,
  userId: string
) {
  // verify ownership first
  const conv = await getConversation(conversationId, userId);
  if (!conv) return null;

  return db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(messages.createdAt);
}

export async function createConversation(
  userId: string,
  model: string,
  title = "新對話"
) {
  const [conv] = await db
    .insert(conversations)
    .values({ userId, model, title })
    .returning();
  return conv;
}

export async function renameConversation(
  id: string,
  userId: string,
  title: string
) {
  const [updated] = await db
    .update(conversations)
    .set({ title, updatedAt: new Date() })
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
    .returning();
  return updated;
}

export async function deleteConversation(id: string, userId: string) {
  const result = await db
    .delete(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
    .returning({ id: conversations.id });
  return result.length > 0;
}

export async function touchConversation(id: string) {
  await db
    .update(conversations)
    .set({ updatedAt: new Date() })
    .where(eq(conversations.id, id));
}

export async function getDailyUsageCount(userId: string): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usageLogs)
    .where(
      and(eq(usageLogs.userId, userId), gte(usageLogs.createdAt, startOfDay))
    );
  return row?.count ?? 0;
}
