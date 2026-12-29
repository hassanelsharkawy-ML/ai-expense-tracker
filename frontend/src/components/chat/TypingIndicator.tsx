export function TypingIndicator() {
  return (
    <div
      data-testid="typing-indicator"
      role="status"
      aria-label="المساعد بيكتب…"
      className="animate-bubble-in mr-auto ml-0 flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border border-glass-border bg-card/90 px-4 py-4 shadow-bubble"
    >
      <span className="typing-dot" />
      <span className="typing-dot [animation-delay:150ms]" />
      <span className="typing-dot [animation-delay:300ms]" />
    </div>
  );
}
