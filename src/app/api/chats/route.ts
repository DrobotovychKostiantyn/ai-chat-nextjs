import { createChat } from "@/lib/queries";

export async function POST() {
  try {
    const chat = await createChat();
    return Response.json({ id: chat.id });
  } catch (err) {
    console.error("Create chat error:", err);
    return Response.json({ error: "Failed to create chat" }, { status: 500 });
  }
}
