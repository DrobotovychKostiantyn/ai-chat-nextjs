import type { RefObject } from "react";
import type { Chat } from "@/types/chat";
import { Plus, MessageSquare, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  chats: Chat[];
  activeChatId: number | null;
  hasMore: boolean;
  loading: boolean;
  sentinelRef: RefObject<HTMLDivElement | null>;
  onNewChat: () => void;
  onSelectChat: (id: number) => void;
};

export const HistorySidebar = ({
  chats,
  activeChatId,
  hasMore,
  loading,
  sentinelRef,
  onNewChat,
  onSelectChat,
}: Props) => (
  <aside className="w-72 flex-shrink-0 flex flex-col border-r border-gray-800 bg-gray-900">
    <div className="px-4 py-4 border-b border-gray-800 flex items-center justify-between">
      <div>
        <h2 className="font-semibold text-white text-sm">Chats</h2>
        <p className="text-xs text-gray-500 mt-0.5">Saved in PostgreSQL</p>
      </div>
      <button
        onClick={onNewChat}
        title="New Chat"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        New Chat
      </button>
    </div>

    <div className="flex-1 overflow-y-auto">
      {chats.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center h-40 text-center px-4 gap-2">
          <MessageSquare className="w-6 h-6 text-gray-600" />
          <p className="text-gray-500 text-xs">No chats yet.</p>
          <p className="text-gray-600 text-xs">Click "New Chat" to start.</p>
        </div>
      )}

      {chats.map((chat) => {
        const isActive = chat.id === activeChatId;
        return (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={cn(
              "w-full text-left px-4 py-3 border-b border-gray-800/60 transition-colors",
              isActive
                ? "bg-blue-600/20 border-l-2 border-l-blue-500"
                : "hover:bg-gray-800/40"
            )}
          >
            <p className={cn("text-xs font-medium truncate", isActive ? "text-blue-300" : "text-gray-200")}>
              {chat.title}
            </p>
            <p className="text-xs text-gray-600 mt-0.5">
              {chat.createdAt ? new Date(chat.createdAt).toLocaleString() : ""}
            </p>
          </button>
        );
      })}

      <div ref={sentinelRef} className="h-4" />

      {loading && (
        <div className="flex justify-center py-4">
          <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
        </div>
      )}

      {!hasMore && chats.length > 0 && (
        <p className="text-center text-xs text-gray-600 py-3">
          All {chats.length} chats loaded
        </p>
      )}
    </div>
  </aside>
);
