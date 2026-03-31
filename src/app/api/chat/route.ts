import { getChatMessageCount, saveMessage, updateChatTitle } from "@/lib/queries";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

export async function POST(req: Request) {
  const { message, chatId } = await req.json();
  const userMessage: string = message ?? "";

  if (!chatId) {
    return Response.json({ error: "chatId is required" }, { status: 400 });
  }

  // Set chat title from the first message
  const count = await getChatMessageCount(chatId).catch(() => 1);
  if (count === 0) {
    await updateChatTitle(chatId, userMessage.slice(0, 60)).catch(() => null);
  }

  const encoder = new TextEncoder();
  let fullResponse = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const res = await fetch(GROQ_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model: GROQ_MODEL,
            messages: [{ role: "user", content: userMessage }],
            stream: true,
          }),
        });

        if (!res.ok || !res.body) {
          const err = await res.text();
          console.error("Groq error:", err);
          controller.close();
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split("\n")) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const json = JSON.parse(data);
              const text: string = json.choices?.[0]?.delta?.content ?? "";
              if (text) {
                fullResponse += text;
                controller.enqueue(encoder.encode(text));
              }
            } catch {
              // skip malformed SSE lines
            }
          }
        }

        await saveMessage(chatId, userMessage, fullResponse).catch((err) =>
          console.error("DB save error:", err)
        );
      } catch (err) {
        console.error("Groq stream error:", err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
