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

## Site architecture
- Keep the seven scenes in the home route as an isolated DOM island in `site/reference-markup.ts`; the reference's frame-by-frame engine owns its internal DOM, React owns only its container.
- Keep scene interactions in `public/reference-runtime/` (deck, ink, carousel, calendar and map modules); this preserves exact timing without React rerenders interrupting animation.
- Keep fictional identity consistent across reference markup and runtime config; never restore reference owner contacts or booking API calls.
- Serve photos, fonts, video and flight frames as real files under `public/assets/`; the runtime media manifest must use local `/assets/` URLs so standalone Cloudflare deployments do not depend on Lovable asset storage.
- Serve MapLibre's vendored JS, worker and CSS under the runtime vendor folder; executable and stylesheet MIME types must remain correct.
- Keep date-only rental calculations in `public/reference-runtime/rental-rules.js` with tests; the runtime calendar uses these exact rules.
- The booking sheet is explicitly non-submitting demo UI until the owner requests live booking and supplies working contacts; never forward visitor information to the reference site's services.
