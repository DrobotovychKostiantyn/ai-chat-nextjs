import { BotMessageSquare, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = { isStreaming: boolean };

export const ChatHeader = ({ isStreaming }: Props) => (
  <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-900 flex-shrink-0">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
        <BotMessageSquare className="w-4 h-4 text-white" />
      </div>
      <div>
        <h1 className="font-semibold text-white">AI Chat</h1>
        <p className="text-xs text-gray-400">Powered by Claude</p>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <Circle
        className={cn(
          "w-2 h-2 fill-current",
          isStreaming ? "text-yellow-400 animate-pulse" : "text-green-400"
        )}
      />
      <span className="text-xs text-gray-400">{isStreaming ? "Typing..." : "Ready"}</span>
    </div>
  </header>
);
