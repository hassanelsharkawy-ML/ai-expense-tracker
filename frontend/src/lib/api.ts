// The only place that talks to the backend. Change the request or response shapes here.

export interface Credentials {
  username: string;
  password: string;
}

export interface ChatRequest {
  message: string;
  token: string;
  signal?: AbortSignal;
}
export interface DashboardStats {
  total_expenses: number;
  total_transactions: number;
  average_expense: number;
  top_category: string | null;
  category_breakdown: Record<string, number>;
  monthly_breakdown: Record<string, number>;
}


/** A non-2xx answer from the backend, with FastAPI's "detail" text when it sent one. */
export class ApiError extends Error {
  readonly status: number;
  readonly detail: string | null;

  constructor(status: number, detail: string | null) {
    super(detail ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getApiUrl(): string {
  const baseUrl = import.meta.env.VITE_API_URL;
  if (!baseUrl) {
    throw new Error("VITE_API_URL is not set");
  }
  return baseUrl.replace(/\/+$/, "");
}

/** FastAPI sends "detail" as a string, or as a list of { msg } for validation errors. */
async function readDetail(response: Response): Promise<string | null> {
  try {
    const data: unknown = await response.json();
    if (!isRecord(data)) return null;
    const detail = data["detail"];
    if (typeof detail === "string") return detail || null;
    if (Array.isArray(detail)) {
      const parts = detail
        .map((item) => (isRecord(item) ? item["msg"] : null))
        .filter((msg): msg is string => typeof msg === "string" && msg.length > 0);
      return parts.length > 0 ? parts.join(" — ") : null;
    }
    return null;
  } catch {
    return null;
  }
}

interface PostOptions {
  token?: string;
  signal?: AbortSignal;
}

async function postJson(path: string, body: unknown, options: PostOptions = {}): Promise<unknown> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.token) headers["Authorization"] = `Bearer ${options.token}`;

  const init: RequestInit = { method: "POST", headers, body: JSON.stringify(body) };
  if (options.signal) init.signal = options.signal;

  const response = await fetch(`${getApiUrl()}${path}`, init);
  if (!response.ok) {
    throw new ApiError(response.status, await readDetail(response));
  }
  return response.json();
}

/** Creates an account. Rejects with an ApiError (400) when the username is taken. */
export async function registerUser({ username, password }: Credentials): Promise<void> {
  await postJson("/register", { username, password });
}

/** Signs in and resolves with the access token. Rejects with an ApiError (401) on bad credentials. */
export async function loginUser({ username, password }: Credentials): Promise<string> {
  const data = await postJson("/login", { username, password });
  const token = isRecord(data) ? data["access_token"] : null;
  if (typeof token !== "string" || !token) {
    throw new Error("Login response has no access token");
  }
  return token;
}

/** Sends one user message and resolves with the assistant's Markdown reply. */
export async function sendChatMessage({ message, token, signal }: ChatRequest): Promise<string> {
  const options: PostOptions = { token };
  if (signal) options.signal = signal;

  const data = await postJson("/chat", { message }, options);
  const reply = isRecord(data) ? data["reply"] : null;
  if (typeof reply !== "string") {
    throw new Error("Chat response has no reply");
  }
  return reply;
}
/** Fetches dashboard statistics for the authenticated user. */
export async function getDashboardStats(token: string): Promise<DashboardStats> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(`${getApiUrl()}/dashboard`, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new ApiError(response.status, await readDetail(response));
  }

  return response.json() as Promise<DashboardStats>;
}
