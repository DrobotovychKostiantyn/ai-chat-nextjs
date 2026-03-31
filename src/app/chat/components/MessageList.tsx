import type { RefObject } from "react";
import type { Message } from "@/types/chat";
import { BotMessageSquare, User, AlertCircle, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const SUGGESTIONS = [
  "What is the meaning of life?",
  "Tell me something interesting",
  "How does AI work?",
];

type Props = {
  messages: Message[];
  isStreaming: boolean;
  error: string | null;
  bottomRef: RefObject<HTMLDivElement | null>;
  onSuggestionClick: (text: string) => void;
};

export const MessageList = ({
  messages,
  isStreaming,
  error,
  bottomRef,
  onSuggestionClick,
}: Props) => (
  <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
    {messages.length === 0 && (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-blue-600/20 flex items-center justify-center">
          <MessageSquare className="w-8 h-8 text-blue-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Start a conversation</h2>
          <p className="text-gray-400 mt-1 text-sm">
            Responses stream in real-time and are saved to PostgreSQL.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 justify-center mt-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onSuggestionClick(s)}
              className="px-3 py-1.5 text-xs rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 hover:border-gray-600 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    )}

    {messages.map((m) => (
      <div
        key={m.id}
        className={cn("flex gap-3", m.role === "user" ? "justify-end" : "justify-start")}
      >
        {m.role === "assistant" && (
          <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 flex items-center justify-center mt-1">
            <BotMessageSquare className="w-4 h-4 text-white" />
          </div>
        )}
        <div
          className={cn(
            "max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed",
            m.role === "user"
              ? "bg-blue-600 text-white rounded-br-sm"
              : "bg-gray-800 text-gray-100 rounded-bl-sm"
          )}
        >
          {m.role === "assistant" ? (
            m.content === "" && isStreaming ? (
              <span className="inline-flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            ) : (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
              </div>
            )
          ) : (
            <p className="whitespace-pre-wrap">{m.content}</p>
          )}
        </div>
        {m.role === "user" && (
          <div className="w-8 h-8 rounded-full bg-gray-600 flex-shrink-0 flex items-center justify-center mt-1">
            <User className="w-4 h-4 text-white" />
          </div>
        )}
      </div>
    ))}

    {error && (
      <div className="flex justify-center">
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-900/40 border border-red-700 text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      </div>
    )}

    <div ref={bottomRef} />
  </div>
);
