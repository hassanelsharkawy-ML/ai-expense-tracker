import { Check, CircleAlert, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import type { ChatMessage } from "@/hooks/useChat";

import { MarkdownMessage } from "./MarkdownMessage";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and non-secure pages have no clipboard API.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const handleCopy = async () => {
    if (await copyText(text)) {
      toast.success("تم النسخ");
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } else {
      toast.error("تعذّر النسخ");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="نسخ الرد"
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-card/80 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
    >
      {copied ? (
        <Check className="size-3.5" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
      <span>{copied ? "تم النسخ" : "نسخ"}</span>
    </button>
  );
}

// Physical margins on purpose: user bubbles sit on the right and assistant bubbles on the
// left whatever the text direction.
export function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div
        data-testid="user-message"
        dir="auto"
        className="animate-bubble-in bg-primary-gradient mr-0 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 leading-7 break-words whitespace-pre-wrap text-primary-foreground shadow-glow"
      >
        {message.content}
      </div>
    );
  }

  if (message.isError) {
    return (
      <div
        data-testid="error-message"
        role="alert"
        className="animate-bubble-in mr-auto ml-0 flex w-fit max-w-[85%] items-start gap-2 rounded-2xl rounded-bl-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 leading-7 text-destructive"
      >
        <CircleAlert className="mt-1.5 size-4 shrink-0" aria-hidden="true" />
        <span>{message.content}</span>
      </div>
    );
  }

  return (
    <div className="animate-bubble-in mr-auto ml-0 flex w-fit max-w-[92%] min-w-0 flex-col items-start gap-1 sm:max-w-[85%]" dir="ltr">
      <div
        data-testid="assistant-message"
        dir="rtl"
        className="max-w-full min-w-0 rounded-2xl rounded-bl-md border border-glass-border bg-card/90 px-4 py-2.5 text-card-foreground shadow-bubble"
      >
        <MarkdownMessage content={message.content} />
      </div>
      <div dir="rtl">
        <CopyButton text={message.content} />
      </div>
    </div>
  );
}
