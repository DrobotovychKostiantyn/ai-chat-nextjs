import type { Chat as DrizzleChat, ChatMessage as DrizzleChatMessage } from "@/lib/schema";

export type Chat = DrizzleChat;
export type ChatMessage = DrizzleChatMessage;

export type Message = { id: string; role: "user" | "assistant"; content: string };

/** Convert DB message pairs into flat UI Message array */
export function dbMessagesToUI(dbMessages: ChatMessage[]): Message[] {
  return dbMessages.flatMap((m) => [
    { id: `u-${m.id}`, role: "user" as const, content: m.userMessage },
    { id: `a-${m.id}`, role: "assistant" as const, content: m.aiResponse },
  ]);
}
