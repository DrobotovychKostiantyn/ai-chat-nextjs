import { count, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { chatMessages, chats } from "./schema";

// ── Chats ──────────────────────────────────────────────────────────────────────

export async function createChat() {
  const [chat] = await db.insert(chats).values({ title: "New Chat" }).returning();
  return chat;
}

export async function updateChatTitle(chatId: number, title: string) {
  await db.update(chats).set({ title }).where(eq(chats.id, chatId));
}

export async function getChats(limit: number, offset: number) {
  return db
    .select()
    .from(chats)
    .orderBy(desc(chats.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getTotalChats() {
  const [result] = await db.select({ value: count() }).from(chats);
  return result.value;
}

// ── Messages ───────────────────────────────────────────────────────────────────

export async function getChatMessages(chatId: number) {
  return db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.chatId, chatId))
    .orderBy(chatMessages.createdAt);
}

export async function getChatMessageCount(chatId: number) {
  const [result] = await db
    .select({ value: count() })
    .from(chatMessages)
    .where(eq(chatMessages.chatId, chatId));
  return result.value;
}

export async function saveMessage(chatId: number, userMessage: string, aiResponse: string) {
  const [msg] = await db
    .insert(chatMessages)
    .values({ chatId, userMessage, aiResponse })
    .returning();
  return msg;
}
