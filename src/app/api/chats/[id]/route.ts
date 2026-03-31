import { getChatMessages } from "@/lib/queries";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const chatId = parseInt(id, 10);

  if (isNaN(chatId)) {
    return Response.json({ error: "Invalid chat id" }, { status: 400 });
  }

  try {
    const messages = await getChatMessages(chatId);
    return Response.json({ messages });
  } catch (err) {
    console.error("Get chat messages error:", err);
    return Response.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}
