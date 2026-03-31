import { getChats, getTotalChats } from "@/lib/queries";
import { NextRequest } from "next/server";

const PAGE_SIZE = 10;

export async function GET(req: NextRequest) {
  const page = parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);
  const offset = (page - 1) * PAGE_SIZE;

  try {
    const [chats, total] = await Promise.all([
      getChats(PAGE_SIZE, offset),
      getTotalChats(),
    ]);

    return Response.json({
      chats,
      total,
      page,
      hasMore: offset + chats.length < total,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("History fetch error:", message);
    return Response.json({ chats: [], total: 0, page, hasMore: false, dbError: message });
  }
}
