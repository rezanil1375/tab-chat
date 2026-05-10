import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useChatStore } from "@/store/useChatStore";

type Props = {
  peerName: string;
  peerId: string;
};

export default function Composer({ peerName, peerId }: Props) {
  const [text, setText] = useState("");
  const sendMessage = useChatStore((s) => s.sendMessage);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText("");
    ref.current?.focus();
  }, [peerId]);

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    sendMessage(t);
    setText("");
  };

  const onKey = (e: {
    key: string;
    shiftKey: boolean;
    preventDefault: () => void;
  }) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const auto = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  return (
    <div className="border-t border-border bg-background/80 backdrop-blur">
      <div className="mx-auto max-w-3xl px-6 py-4">
        <div className="flex items-end gap-3 rounded-lg border border-border bg-card/60 px-4 py-3 focus-within:border-primary/60 transition">
          <textarea
            ref={(el) => {
              ref.current = el;
              auto(el);
            }}
            rows={1}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              auto(e.target);
            }}
            onKeyDown={onKey}
            placeholder={`message ${peerName.toLowerCase()}…`}
            className="flex-1 resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground/60"
          />
          <Button
            type="button"
            size="sm"
            onClick={submit}
            disabled={!text.trim()}
            className="h-9 rounded-md px-4 font-mono text-[10px] uppercase tracking-[0.24em]"
          >
            send &rarr;
          </Button>
        </div>
        <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">
          <span>enter to send</span>
          <span>{text.length} chars</span>
        </div>
      </div>
    </div>
  );
}
