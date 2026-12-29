import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";

import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/hooks/useChat";
import { useTheme } from "@/hooks/useTheme";

import { ChatHeader } from "./ChatHeader";
import { ChatInput } from "./ChatInput";
import { EmptyState } from "./EmptyState";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";

export function ChatPage() {
  const navigate = useNavigate();

  const { messages, isLoading, isReady, sendMessage, newChat } = useChat();
  const { username, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const scrollRef = useRef<HTMLElement>(null);

  const hasConversation = messages.some((message) => message.role === "user");
  const visibleMessages = messages.filter((message) => message.id !== "welcome");

  useEffect(() => {
    const list = scrollRef.current;
    if (!list || !hasConversation) return;
    list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading, hasConversation]);

  return (
    <div className="bg-page-gradient relative h-dvh overflow-clip text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-blob-1 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 size-[28rem] rounded-full bg-blob-2 blur-3xl"
      />

      <div className="relative mx-auto flex h-full w-full max-w-[732px] flex-col sm:px-4 sm:py-4">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-glass backdrop-blur-xl sm:rounded-3xl sm:border sm:border-glass-border sm:shadow-glass">
          <ChatHeader
            isDark={isDark}
            username={username ?? ""}
            onToggleTheme={toggleTheme}
            onNewChat={newChat}
            onLogout={logout}
            onDashboard={() => navigate({ to: "/dashboard" })}
          />

          <main ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto" aria-live="polite">
            <div className="flex min-h-full flex-col gap-3 px-4 py-5 sm:px-5">
              {isReady && !hasConversation && (
                <EmptyState disabled={isLoading} onSelect={sendMessage} />
              )}
              {isReady &&
                hasConversation &&
                visibleMessages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
              {isLoading && <TypingIndicator />}
            </div>
          </main>

          <footer className="shrink-0 border-t border-border/60">
            <div className="px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
              <ChatInput disabled={isLoading} onSend={sendMessage} />
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}