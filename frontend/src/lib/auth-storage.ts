// The signed-in session, kept in the browser's localStorage. Nothing here runs on the server:
// the token never leaves the browser, so the server always sees "signed out".

export const AUTH_TOKEN_KEY = "auth_token";
export const AUTH_USER_KEY = "auth_user";

export interface AuthSession {
  token: string;
  username: string;
}

export function chatStorageKey(username: string): string {
  return `chat_${username}`;
}

let cached: AuthSession | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function readSession(): AuthSession | null {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const username = localStorage.getItem(AUTH_USER_KEY);
    return token && username ? { token, username } : null;
  } catch {
    return null;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

/** The current session, or null when signed out (always null on the server). */
export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  if (!loaded) {
    cached = readSession();
    loaded = true;
  }
  return cached;
}

export function getServerAuthSession(): AuthSession | null {
  return null;
}

export function saveAuthSession(session: AuthSession): void {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, session.token);
    localStorage.setItem(AUTH_USER_KEY, session.username);
  } catch {
    // Storage can be full or blocked; the session still works until the page is closed.
  }
  cached = session;
  loaded = true;
  emit();
}

/** Signs out: removes the token, the username and that user's saved conversation. */
export function clearAuthSession(): void {
  const username = getAuthSession()?.username;
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    if (username) localStorage.removeItem(chatStorageKey(username));
  } catch {
    // Nothing to clean up when storage is blocked.
  }
  cached = null;
  loaded = true;
  emit();
}

export function subscribeAuthSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
