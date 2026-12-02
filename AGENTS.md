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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Poster renders as DOM at a fixed 1280px design width (`src/components/poster/Poster.tsx`, styles under `.poster` in `src/styles.css`) and is CSS-scaled for preview; why: one layout for preview and export.
- Export uses `html2canvas-pro` on an off-screen unscaled copy; poster CSS avoids background-clip:text, filters, inline SVG and symbol glyphs (shapes are CSS-drawn); why: those break or differ in canvas export and on iOS.
- Poster data shape and pure table operations live in `src/lib/poster-data.ts`; saved templates use localStorage via `src/lib/poster-storage.ts` (user chose no sign-in); Lovable Cloud is enabled but unused.
- Each poster template has its own data shape, default content, poster component and editor, registered in `src/lib/poster-templates.ts`; data without a `template` field is the purple one; why: posters saved before more templates existed must still load.
- The working copy is kept per template (`poster-workspace-v2` in localStorage); why: switching templates must not discard edits.
