import { useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function TypingDots() {
  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md bg-muted px-3 py-2.5">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/60"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}

function Message({ turn }) {
  const isStudent = turn.role === "student";
  return (
    <div className={cn("flex", isStudent ? "justify-end" : "justify-start")}>
      <p
        className={cn(
          "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
          isStudent
            ? "rounded-br-md bg-foreground text-background"
            : "rounded-bl-md bg-muted text-foreground",
        )}
      >
        {turn.say}
      </p>
    </div>
  );
}

export default function ChatPanel({ turns = [], sending = false, onSend, className }) {
  const [value, setValue] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns.length, sending]);

  const submit = () => {
    const text = value.trim();
    if (!text || sending) return;
    setValue("");
    onSend(text);
  };

  return (
    <section className={cn("flex flex-col bg-card", className)}>
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-marker-pink to-marker-blue text-white">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <p className="text-sm font-bold">Your tutor</p>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {turns
          .filter((turn) => turn.say)
          .map((turn, index) => (
            <Message key={turn.id || `turn-${index}`} turn={turn} />
          ))}
        {sending && <TypingDots />}
      </div>

      <div className="border-t border-border p-3">
        <div className="flex items-end gap-2 rounded-2xl border border-border bg-background p-1.5">
          <textarea
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Ask a question…"
            className="max-h-32 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button
            size="icon"
            onClick={submit}
            disabled={!value.trim() || sending}
            className="h-8 w-8 shrink-0 rounded-xl"
            aria-label="Send message"
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 px-1 text-[11px] text-muted-foreground">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </section>
  );
}