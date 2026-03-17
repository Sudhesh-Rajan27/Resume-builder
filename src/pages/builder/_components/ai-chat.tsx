import { useMemo, useRef, useState } from "react";

import { Button, Input, ScrollArea } from "@/vendor/ui";
import { cn } from "@/vendor/utils";

type ChatMsg = { role: "user" | "assistant"; content: string };

export const AiChatPanel = () => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: "Hi! Paste your resume text or ask me to improve a section." },
  ]);
  const [text, setText] = useState("");

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const canSend = text.trim().length > 0;

  const send = () => {
    const content = text.trim();
    if (!content) return;

    setText("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content },
      { role: "assistant", content: "Got it. (AI integration not wired yet — UI only.)" },
    ]);

    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }));
  };

  const header = useMemo(
    () => (
      <div className="flex items-center justify-between px-6 py-4 liquid-glass">
        <h2 className="text-lg font-bold text-foreground">AI Chat</h2>
        <Button
          variant="ghost"
          size="sm"
          className="font-semibold text-foreground hover:bg-white/20"
          onClick={() => setMessages([{ role: "assistant", content: "Cleared. Ask me anything." }])}
        >
          Clear
        </Button>
      </div>
    ),
    [],
  );

  return (
    <div className="flex h-screen flex-col pt-16">
      <div className="sticky top-0 z-20 bg-secondary-accent/25 p-4">
        {header}
      </div>

      <ScrollArea className="min-h-0 flex-1 px-4 py-4">
        <div className="flex flex-col gap-3">
          {messages.map((m, i) => (
            <div
              key={i}
              style={m.role === "assistant" ? { backgroundColor: "#cb5454" } : undefined}
              className={cn(
                "max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-md",
                m.role === "user" ? "ml-auto bg-primary text-white" : "mr-auto text-white",
              )}
            >
              {m.content}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <div className="border-t border-border bg-secondary-accent/25 p-3">
        <div className="flex items-center gap-2">
          <Input
            value={text}
            placeholder="Ask AI to rewrite, summarize, or improve..."
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
          />
          <Button
            disabled={!canSend}
            onClick={send}
            style={{ backgroundColor: canSend ? "#cb5454" : undefined }}
            className="text-white hover:opacity-90"
          >
            Send
          </Button>
        </div>
      </div>
    </div>
  );
};



