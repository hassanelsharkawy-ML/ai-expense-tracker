import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useAuth } from "@/contexts/AuthContext";
import { ApiError, sendChatMessage } from "@/lib/api";
import { chatStorageKey } from "@/lib/auth-storage";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  isError?: boolean;
}

export const ERROR_MESSAGE = "حصل خطأ في الاتصال بالسيرفر، حاول تاني";
export const SESSION_EXPIRED_MESSAGE = "انتهت الجلسة، سجّل الدخول من جديد";

export const WELCOME_MESSAGE = [
  "أهلاً بيك 👋 أنا **مساعد المصاريف**.",
  "",
  "اكتبلي مصاريفك بالعربي أو الإنجليزي وأنا هسجّلها وأرتّبها لك. ممكن مثلاً:",
  "",
  "- تضيف مصروف جديد: «أضف 50 جنيه مواصلات»",
  "- تعرض كل مصاريفك أو مصاريف فئة معيّنة",
  "- تسأل عن إجمالي اللي صرفته",
].join("\n");

export const QUICK_ACTIONS = [
  "اعرض مصاريفي",
  "كام إجمالي مصاريفي؟",
  "أضف 50 جنيه مواصلات",
  "اعرض مصاريف الأكل",
] as const;

// The single shared conversation saved before accounts existed; removed on first load.
const LEGACY_STORAGE_KEY = "expense-assistant-chat";

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record["id"] === "string" &&
    typeof record["content"] === "string" &&
    (record["role"] === "user" || record["role"] === "assistant")
  );
}

/** Reads a user's saved conversation; anything missing or malformed counts as no saved chat. */
function readStoredMessages(username: string): ChatMessage[] | null {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = localStorage.getItem(chatStorageKey(username));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0 || !parsed.every(isChatMessage)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function createWelcomeMessage(): ChatMessage {
  return { id: "welcome", role: "assistant", content: WELCOME_MESSAGE };
}

/** All chat state and behaviour: messages, sending, resetting and saving per signed-in user. */
export function useChat() {
  const { token, username, logout } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [isLoading, setIsLoading] = useState(false);
  // False until the saved conversation has been read, so the UI never flashes an empty chat.
  const [isReady, setIsReady] = useState(false);

  // Bumped by "New chat" and on leaving the page, so a reply that arrives afterwards is dropped.
  const generationRef = useRef(0);
  const loadingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const tokenRef = useRef(token);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(
    () => () => {
      generationRef.current += 1;
      abortRef.current?.abort();
    },
    [],
  );

  // Restore this user's saved conversation after a refresh or sign-in.
  useEffect(() => {
    if (!username) return;
    setMessages(readStoredMessages(username) ?? [createWelcomeMessage()]);
    setIsReady(true);
  }, [username]);

  // Save once there is a real conversation; a fresh chat leaves nothing behind.
  useEffect(() => {
    if (!isReady || !username) return;
    try {
      if (messages.some((message) => message.role === "user")) {
        localStorage.setItem(chatStorageKey(username), JSON.stringify(messages));
      } else {
        localStorage.removeItem(chatStorageKey(username));
      }
    } catch {
      // Storage can be full or blocked; the chat still works for this visit.
    }
  }, [isReady, messages, username]);

  const sendMessage = useCallback(
    async (text: string) => {
      const message = text.trim();
      const requestToken = tokenRef.current;
      if (!message || !requestToken || loadingRef.current) return;

      const generation = generationRef.current;
      const controller = new AbortController();
      abortRef.current = controller;
      loadingRef.current = true;
      setIsLoading(true);
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", content: message }]);

      try {
        const reply = await sendChatMessage({
          message,
          token: requestToken,
          signal: controller.signal,
        });
        if (generationRef.current !== generation) return;
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), role: "assistant", content: reply },
        ]);
      } catch (error) {
        if (generationRef.current !== generation) return;
        if (error instanceof ApiError && error.status === 401) {
          // Expired or invalid token: sign out and send the user back to the sign-in page.
          toast.error(SESSION_EXPIRED_MESSAGE);
          logout();
          return;
        }
        console.error("Chat request failed", error);
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), role: "assistant", content: ERROR_MESSAGE, isError: true },
        ]);
      } finally {
        if (generationRef.current === generation) {
          loadingRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [logout],
  );

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    generationRef.current += 1;
    loadingRef.current = false;
    setIsLoading(false);
    setMessages([createWelcomeMessage()]);
  }, []);

  return { messages, isLoading, isReady, sendMessage, newChat };
}
