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
- Butterflies always use the silhouette traced from the official logo (`src/components/butterfly/butterfly-path.ts`) and logo slots from `formation.ts`; the logo itself is only ever the uploaded artwork asset — never redraw it.
- The cinematic intro lives only on `/`, plays on every visit (each full page load; an in-memory flag stops replays on in-app navigation back to `/`) and is hidden before paint by the inline boot script in `__root.tsx`; keep that script and the `.intro-skip`/`.intro-pending` CSS in sync.
- Catalogue and store facts live in `src/content/` (structured content layer); products are the boutique's real Tom Ford / Lancôme stock (Black Friday prices; `compareAtMnt` = pre-sale price, which triggers the `SaleRibbon`). Packshots live in `src/assets/products/real/<slug>.*`.
- Visitor submissions (inquiries, order requests) go to the cPanel MySQL database via server functions in `src/lib/submissions.ts` (schema: `db/schema.sql`; env DB_HOST/DB_NAME/DB_USER/DB_PASSWORD); Supabase is removed. `/brief` answers go to `brief_submissions`, its uploads to `<app root>/uploads` + `brief_files`; `/admin` (env ADMIN_KEY) shows all submissions; payment providers plug in via `src/lib/payments/types.ts` and run server-side.
- UI copy goes through `src/content/dictionary.ts` (EN + MN); add both languages for every new string.
- `/admin` (env ADMIN_KEY) has pages for orders (status), inquiries (handled/delete), brief, products and chat log. Product edits (price, sale price, hidden, sold out, short text) live in MySQL `product_overrides` and are layered over `src/content/products.ts` by `applyOverrides`; the code stays the source of truth for everything else. Schema changes go in `db/schema.sql` plus a `db/migrations/NNN-*.sql` for the live DB.
- Deploy: the cPanel host cannot build (Vite runs out of memory there). Build locally (`pnpm build`), upload `.output` + `server.cjs` to `/home/beautys1/beaty_success_app`, then touch `tmp/restart.txt`. `.github/workflows/deploy.yml` does this over FTPS once GitHub Actions is unlocked and FTP secrets are set.
