# DetectAI architecture

- Hidden visual details and Recovery PINs live only in service-role tables (`found_item_secrets`, `verification_sessions`) and are never returned to the browser or written to `agent_logs`. Why: they are the proof of ownership.
- All writes go through server functions in `src/lib/detect.functions.ts`; agent logic and AI calls stay in `src/lib/detect/*.server.ts`. Why: anon has SELECT only, there is no sign-in.
- Found item photos are stored privately and never displayed after upload. Why: the photo would reveal the hidden details.
- Pure rules (zone proximity, time difference, pass rule, PIN) live in `src/lib/detect/shared.ts` and are tested in `src/test/detect-rules.test.ts`.
- AI calls use the Lovable AI Gateway SDK with the current Gemini Flash model through `askJson` in `src/lib/detect/ai.server.ts`. Why: the user asked for Gemini Flash; retired versions are replaced by the current one.
- The dashboard is one polled query (`dashboardQuery`); invalidate `["dashboard"]` after every write.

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
