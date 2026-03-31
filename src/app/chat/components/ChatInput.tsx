"use client";

import { useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Send, Square } from "lucide-react";
import { cn } from "@/lib/utils";

const schema = yup.object({
  message: yup.string().trim().min(1).required(),
});

type FormValues = { message: string };

type Props = {
  isStreaming: boolean;
  disabled?: boolean;
  prefill?: string;
  onPrefillConsumed?: () => void;
  onSubmit: (text: string) => void;
  onStop: () => void;
};

export const ChatInput = ({
  isStreaming,
  disabled = false,
  prefill,
  onPrefillConsumed,
  onSubmit,
  onStop,
}: Props) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { register, handleSubmit, reset, setValue, watch } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { message: "" },
  });

  const messageValue = watch("message");

  // Apply suggestion prefill from parent
  useEffect(() => {
    if (prefill) {
      setValue("message", prefill, { shouldValidate: true });
      onPrefillConsumed?.();
      textareaRef.current?.focus();
    }
  }, [prefill, setValue, onPrefillConsumed]);

  function resizeTextarea(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }

  const onFormSubmit = (data: FormValues) => {
    onSubmit(data.message.trim());
    reset();
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const { ref: registerRef, ...registerRest } = register("message");

  return (
    <div className="px-6 pb-6 pt-2 border-t border-gray-800 bg-gray-900 flex-shrink-0">
      <form
        onSubmit={handleSubmit(onFormSubmit)}
        className="flex gap-3 items-end max-w-3xl mx-auto"
      >
        <textarea
          {...registerRest}
          ref={(el) => {
            registerRef(el);
            (textareaRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = el;
          }}
          rows={1}
          disabled={isStreaming || disabled}
          placeholder={
            disabled
              ? "Create or select a chat to start..."
              : "Message... (Enter to send, Shift+Enter for newline)"
          }
          onChange={(e) => {
            registerRest.onChange(e);
            resizeTextarea(e.target);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(onFormSubmit)();
            }
          }}
          className={cn(
            "flex-1 bg-gray-800 text-gray-100 placeholder-gray-500 rounded-xl px-4 py-3 text-sm resize-none",
            "focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-700",
            "min-h-[48px] max-h-[160px] transition-colors",
            (isStreaming || disabled) && "opacity-60 cursor-not-allowed"
          )}
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            title="Stop generation"
            className="flex-shrink-0 w-12 h-12 rounded-xl bg-red-600 hover:bg-red-500 flex items-center justify-center transition-colors"
          >
            <Square className="w-4 h-4 text-white fill-white" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!messageValue?.trim() || disabled}
            title="Send message"
            className={cn(
              "flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
              messageValue?.trim() && !disabled
                ? "bg-blue-600 hover:bg-blue-500"
                : "bg-gray-700 cursor-not-allowed"
            )}
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        )}
      </form>
      <p className="text-center text-xs text-gray-600 mt-2">
        Responses are powered by Claude and saved to PostgreSQL.
      </p>
    </div>
  );
};
