import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api";
import {
  authErrorMessage,
  CONNECTION_ERROR_MESSAGE,
  credentialsSchema,
  translateAuthDetail,
} from "@/lib/auth-form";

describe("credentialsSchema", () => {
  it("requires a username of at least 3 characters", () => {
    expect(credentialsSchema.safeParse({ username: "ab", password: "secret1" }).success).toBe(false);
    expect(credentialsSchema.safeParse({ username: "abc", password: "secret1" }).success).toBe(true);
  });

  it("requires a password of at least 6 characters", () => {
    expect(credentialsSchema.safeParse({ username: "fatma", password: "12345" }).success).toBe(false);
    expect(credentialsSchema.safeParse({ username: "fatma", password: "123456" }).success).toBe(true);
  });
});

describe("auth error messages", () => {
  it("translates the known backend messages to Arabic", () => {
    expect(translateAuthDetail("Username already exists.")).toBe("اسم المستخدم موجود بالفعل");
    expect(translateAuthDetail("Invalid username or password.")).toBe(
      "اسم المستخدم أو كلمة المرور غير صحيحة",
    );
  });

  it("shows any other backend message as it was sent", () => {
    expect(authErrorMessage(new ApiError(400, "Password too weak."))).toBe("Password too weak.");
  });

  it("shows the connection message when the backend could not be reached", () => {
    expect(authErrorMessage(new TypeError("Failed to fetch"))).toBe(CONNECTION_ERROR_MESSAGE);
  });
});
