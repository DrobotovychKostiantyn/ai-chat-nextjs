"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { useStreamingChat, useHistory } from "@/hooks";
import { ChatHeader, MessageList, ChatInput, HistorySidebar } from "./components";
import { dbMessagesToUI } from "@/types/chat";
import type { ChatMessage } from "@/types/chat";

export default function ChatPage() {
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [prefill, setPrefill] = useState<string | undefined>(undefined);

  const { chats, hasMore, loading: historyLoading, loadMore, refetch: refetchHistory } =
    useHistory();

  const { messages, setMessages, isStreaming, error, send, stop } = useStreamingChat(
    activeChatId,
    refetchHistory
  );

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bottom = chatBottomRef.current;
    if (!bottom) return;
    const container = bottom.parentElement;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (distanceFromBottom < 150) {
      bottom.scrollIntoView({ behavior: "instant" });
    }
  }, [messages]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  const handleNewChat = useCallback(async () => {
    try {
      const res = await fetch("/api/chats", { method: "POST" });
      const data = await res.json();
      setActiveChatId(data.id);
      setMessages([]);
      refetchHistory();
    } catch (err) {
      console.error("Failed to create chat:", err);
    }
  }, [setMessages, refetchHistory]);

  const handleSelectChat = useCallback(
    async (id: number) => {
      if (id === activeChatId) return;
      setActiveChatId(id);
      try {
        const res = await fetch(`/api/chats/${id}`);
        const data = await res.json();
        setMessages(dbMessagesToUI(data.messages as ChatMessage[]));
      } catch (err) {
        console.error("Failed to load chat:", err);
      }
    },
    [activeChatId, setMessages]
  );

  const handleSend = useCallback(
    (text: string) => {
      if (!text.trim() || isStreaming) return;
      send(text);
    },
    [isStreaming, send]
  );

  const handleSuggestionClick = useCallback(
    async (text: string) => {
      if (activeChatId === null) {
        await handleNewChat();
      }
      setPrefill(text);
    },
    [activeChatId, handleNewChat]
  );

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      <HistorySidebar
        chats={chats}
        activeChatId={activeChatId}
        hasMore={hasMore}
        loading={historyLoading}
        sentinelRef={sentinelRef}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <ChatHeader isStreaming={isStreaming} />
        <MessageList
          messages={messages}
          isStreaming={isStreaming}
          error={error}
          bottomRef={chatBottomRef}
          onSuggestionClick={handleSuggestionClick}
        />
        <ChatInput
          isStreaming={isStreaming}
          disabled={activeChatId === null}
          prefill={prefill}
          onPrefillConsumed={() => setPrefill(undefined)}
          onSubmit={handleSend}
          onStop={stop}
        />
      </div>
    </div>
  );
}
