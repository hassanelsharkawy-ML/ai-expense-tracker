import { createFileRoute, redirect } from "@tanstack/react-router";

import { ChatPage } from "@/components/chat/ChatPage";
import { getAuthSession } from "@/lib/auth-storage";

const TITLE = "مساعد المصاريف — AI Expense Tracker Assistant";
const DESCRIPTION = "سجّل مصاريفك واسأل عنها بالعربي أو الإنجليزي من خلال محادثة بسيطة.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  // The session lives only in the browser's localStorage, so the check cannot run on the server.
  ssr: false,
  beforeLoad: () => {
    if (!getAuthSession()) throw redirect({ to: "/auth" });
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
  component: Index,
});

function Index() {
  return <ChatPage />;
}
