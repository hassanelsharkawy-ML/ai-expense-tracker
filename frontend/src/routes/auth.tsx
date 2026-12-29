import { createFileRoute, redirect } from "@tanstack/react-router";

import { AuthPage } from "@/components/auth/AuthPage";
import { getAuthSession } from "@/lib/auth-storage";

const TITLE = "تسجيل الدخول — مساعد المصاريف";
const DESCRIPTION = "سجّل دخولك أو أنشئ حساباً جديداً عشان تسجّل مصاريفك وتتابعها.";

export const Route = createFileRoute("/auth")({
  // The session lives only in the browser's localStorage, so the check cannot run on the server.
  ssr: false,
  beforeLoad: () => {
    if (getAuthSession()) throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});
