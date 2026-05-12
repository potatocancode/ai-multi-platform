"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "ai/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ModelSelector } from "./model-selector";
import { MessageInput } from "./message-input";
import { MessageBubble, type ChatMessage } from "./message-bubble";
import { ThemeToggle } from "@/components/theme-toggle";
import { MODELS } from "@/lib/ai/models";
import { Sparkles } from "lucide-react";

interface Props {
  conversationId: string;
  initialModel: string;
  initialMessages: ChatMessage[];
  userPlan: "free" | "pro" | "enterprise";
}

export function ChatPanel({
  conversationId,
  initialModel,
  initialMessages,
  userPlan,
}: Props) {
  const router = useRouter();
  const [model, setModel] = useState(initialModel);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Map message id → model used (only known for messages loaded from DB)
  const initialModelMap = useMemo(() => {
    const m = new Map<string, string>();
    initialMessages.forEach((msg) => {
      if (msg.model) m.set(msg.id, msg.model);
    });
    return m;
  }, [initialMessages]);

  const {
    messages,
    input,
    setInput,
    handleSubmit,
    isLoading,
    stop,
  } = useChat({
    api: "/api/chat",
    id: conversationId,
    initialMessages: initialMessages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
    })),
    body: { conversationId, model },
    onError(err) {
      let msg = "發送失敗";
      try {
        const parsed = JSON.parse(err.message);
        msg = parsed.error ?? msg;
      } catch {
        msg = err.message || msg;
      }
      toast.error("錯誤", { description: msg });
    },
    onFinish() {
      router.refresh();
    },
  });

  // Auto-scroll to bottom on new content
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function onSubmit() {
    if (!input.trim()) return;
    handleSubmit(undefined, { body: { conversationId, model } });
  }

  const empty = messages.length === 0;

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <header className="flex h-16 items-center justify-between border-b px-4 md:px-6">
        <ModelSelector
          value={model}
          onChange={setModel}
          userPlan={userPlan}
          disabled={isLoading}
        />
        <ThemeToggle />
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 md:px-6">
          {empty ? (
            <EmptyState
              modelLabel={MODELS[model]?.label ?? model}
              onPick={(prompt) => setInput(prompt)}
            />
          ) : (
            <div className="py-4">
              {messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={{
                    id: m.id,
                    role: m.role as "user" | "assistant" | "system",
                    content: m.content,
                    model:
                      m.role === "assistant"
                        ? initialModelMap.get(m.id) ?? model
                        : null,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="border-t bg-background p-4 md:p-6">
        <MessageInput
          value={input}
          onChange={setInput}
          onSubmit={onSubmit}
          onStop={stop}
          isStreaming={isLoading}
        />
        <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-muted-foreground">
          AI 可能會產生不準確的資訊。重要決策請自行驗證。
        </p>
      </div>
    </div>
  );
}

function EmptyState({
  modelLabel,
  onPick,
}: {
  modelLabel: string;
  onPick: (prompt: string) => void;
}) {
  const samples = [
    "用三句話解釋什麼是量子糾纏",
    "幫我寫一個 Python 函式：判斷字串是否為迴文",
    "請扮演旅遊顧問，幫我規劃 3 天的東京行程",
    "翻譯這句話成英文：「明天會下雨，記得帶傘」",
  ];
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center gap-6 py-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <Sparkles className="h-10 w-10 text-muted-foreground" />
        <h2 className="text-2xl font-bold">和 {modelLabel} 聊聊</h2>
        <p className="text-sm text-muted-foreground">
          隨時可從上方切換不同 AI 模型
        </p>
      </div>
      <div className="grid w-full max-w-2xl gap-2 sm:grid-cols-2">
        {samples.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="rounded-lg border bg-card px-4 py-3 text-left text-sm shadow-sm transition-colors hover:bg-accent"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
