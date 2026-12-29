import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, loginUser, registerUser, sendChatMessage } from "@/lib/api";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function lastCall(fetchMock: ReturnType<typeof vi.fn>): [string, RequestInit] {
  return fetchMock.mock.calls[0] as unknown as [string, RequestInit];
}

describe("sendChatMessage", () => {
  it("POSTs only the message to {VITE_API_URL}/chat with the bearer token and returns the reply", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test/");
    const fetchMock = vi.fn(async () => Response.json({ reply: "**تم**" }));
    vi.stubGlobal("fetch", fetchMock);

    const reply = await sendChatMessage({ message: "اعرض مصاريفي", token: "tok-123" });

    expect(reply).toBe("**تم**");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = lastCall(fetchMock);
    expect(url).toBe("https://api.example.test/chat");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({
      "Content-Type": "application/json",
      Authorization: "Bearer tok-123",
    });
    // No session_id any more: the token identifies the user.
    expect(JSON.parse(String(init.body))).toEqual({ message: "اعرض مصاريفي" });
  });

  it("rejects with a 401 ApiError when the token is expired or invalid", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ detail: "Could not validate credentials" }, { status: 401 })),
    );

    const error = await sendChatMessage({ message: "hi", token: "old" }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(401);
  });

  it("rejects when the server answers with an error status", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("boom", { status: 500 })),
    );

    await expect(sendChatMessage({ message: "hi", token: "t" })).rejects.toThrow();
  });

  it("rejects without calling the network when VITE_API_URL is missing", async () => {
    vi.stubEnv("VITE_API_URL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(sendChatMessage({ message: "hi", token: "t" })).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("loginUser", () => {
  it("POSTs the credentials to /login and returns the access token", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test");
    const fetchMock = vi.fn(async () =>
      Response.json({ access_token: "tok-abc", token_type: "bearer" }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const token = await loginUser({ username: "fatma", password: "secret1" });

    expect(token).toBe("tok-abc");
    const [url, init] = lastCall(fetchMock);
    expect(url).toBe("https://api.example.test/login");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    expect(JSON.parse(String(init.body))).toEqual({ username: "fatma", password: "secret1" });
  });

  it("rejects with the backend's detail on 401", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ detail: "Invalid username or password." }, { status: 401 })),
    );

    const error = await loginUser({ username: "fatma", password: "wrong1" }).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).detail).toBe("Invalid username or password.");
  });
});

describe("registerUser", () => {
  it("POSTs the credentials to /register", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test");
    const fetchMock = vi.fn(async () => Response.json({ message: "User created." }));
    vi.stubGlobal("fetch", fetchMock);

    await registerUser({ username: "fatma", password: "secret1" });

    const [url, init] = lastCall(fetchMock);
    expect(url).toBe("https://api.example.test/register");
    expect(JSON.parse(String(init.body))).toEqual({ username: "fatma", password: "secret1" });
  });

  it("rejects with the backend's detail on 400", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ detail: "Username already exists." }, { status: 400 })),
    );

    const error = await registerUser({ username: "fatma", password: "secret1" }).catch(
      (e: unknown) => e,
    );

    expect((error as ApiError).detail).toBe("Username already exists.");
  });
});
