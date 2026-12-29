import { useNavigate } from "@tanstack/react-router";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { loginUser } from "@/lib/api";
import {
  clearAuthSession,
  getAuthSession,
  getServerAuthSession,
  saveAuthSession,
  subscribeAuthSession,
} from "@/lib/auth-storage";

interface AuthContextValue {
  token: string | null;
  username: string | null;
  /** Calls /login, saves the session and opens the chat. Rejects when the backend refuses. */
  login: (username: string, password: string) => Promise<void>;
  /** Clears the saved session and conversation, then opens the sign-in page. */
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(subscribeAuthSession, getAuthSession, getServerAuthSession);
  const navigate = useNavigate();

  const login = useCallback(
    async (username: string, password: string) => {
      const token = await loginUser({ username, password });
      saveAuthSession({ token, username });
      await navigate({ to: "/" });
    },
    [navigate],
  );

  const logout = useCallback(() => {
    clearAuthSession();
    void navigate({ to: "/auth" });
  }, [navigate]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: session?.token ?? null,
      username: session?.username ?? null,
      login,
      logout,
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
