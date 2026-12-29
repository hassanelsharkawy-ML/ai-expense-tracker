<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Chat architecture
- All chat state and behaviour lives in `src/hooks/useChat.ts`; the only backend call is in `src/lib/api.ts`, which reads its base URL from `VITE_API_URL`. Why: the backend contract must be changeable in one place, with no hardcoded URL.
- The signed-in session (token and username) lives only in the browser: `src/lib/auth-storage.ts` owns the localStorage keys, `src/contexts/AuthContext.tsx` exposes it, and the `/` and `/auth` routes are `ssr: false` with their sign-in check in `beforeLoad`. Why: the external backend issues a bearer token the server never sees, so the check can only run in the browser.
- The page is RTL (`<html dir="rtl">`); message bubbles use physical left/right classes and `dir="auto"` per block. Why: user bubbles stay right and assistant left while Arabic and English text each read correctly.
