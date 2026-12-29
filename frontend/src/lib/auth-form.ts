import { z } from "zod";

import { ApiError } from "@/lib/api";

export const USERNAME_MIN = 3;
export const PASSWORD_MIN = 6;
export const USERNAME_MAX = 64;
export const PASSWORD_MAX = 128;

export const credentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(USERNAME_MIN, "اسم المستخدم لازم يكون 3 حروف على الأقل")
    .max(USERNAME_MAX, "اسم المستخدم طويل جداً"),
  password: z
    .string()
    .min(PASSWORD_MIN, "كلمة المرور لازم تكون 6 حروف على الأقل")
    .max(PASSWORD_MAX, "كلمة المرور طويلة جداً"),
});

export const CONNECTION_ERROR_MESSAGE = "حصل خطأ في الاتصال بالسيرفر، حاول تاني";

const DETAIL_TRANSLATIONS: Record<string, string> = {
  "Username already exists.": "اسم المستخدم موجود بالفعل",
  "Invalid username or password.": "اسم المستخدم أو كلمة المرور غير صحيحة",
};

/** Known backend messages in friendly Arabic; anything else is shown as the backend sent it. */
export function translateAuthDetail(detail: string): string {
  return DETAIL_TRANSLATIONS[detail.trim()] ?? detail;
}

/** The text for the red alert under the form. */
export function authErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.detail) return translateAuthDetail(error.detail);
  return CONNECTION_ERROR_MESSAGE;
}
