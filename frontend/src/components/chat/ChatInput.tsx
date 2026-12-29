import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChatInputProps {
  disabled: boolean;
  onSend: (text: string) => void;
}

export function ChatInput({ disabled, onSend }: ChatInputProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const wasDisabled = useRef(false);

  // Put the cursor back in the box once the reply has arrived.
  useEffect(() => {
    if (wasDisabled.current && !disabled) inputRef.current?.focus();
    wasDisabled.current = disabled;
  }, [disabled]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <Input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        disabled={disabled}
        // Empty box follows the Arabic page; typed text picks its own direction.
        dir={value ? "auto" : "rtl"}
        placeholder="اكتب رسالتك هنا…"
        aria-label="رسالتك"
        autoComplete="off"
        enterKeyHint="send"
        className="h-12 rounded-full border-glass-border bg-card/80 px-5 text-base shadow-bubble transition-shadow focus-visible:shadow-glow md:text-base"
      />
      <Button
        type="submit"
        size="icon"
        disabled={disabled || !value.trim()}
        aria-label="إرسال"
        className="bg-primary-gradient size-12 shrink-0 rounded-full shadow-glow transition-transform hover:scale-105 active:scale-95 disabled:shadow-none"
      >
        <ArrowUp className="size-5" aria-hidden="true" />
      </Button>
    </form>
  );
}
