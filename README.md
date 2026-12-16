# Beauty Success

French perfume boutique site for Beauty Success Mongolia — https://beautysuccessparis.com

TanStack Start (React 19, Vite, Tailwind 4) with a Nitro Node server, MySQL on cPanel.

```sh
pnpm install
pnpm dev      # http://localhost:8080
pnpm test
pnpm build    # → .output/ (run with: node server.cjs)
```

Env (server): `DB_HOST DB_NAME DB_USER DB_PASSWORD ADMIN_KEY BRIEF_KEY`, optional `VERTEX_API_KEY` (chat AI), `UPLOAD_DIR`.
Schema: `db/schema.sql`. Deploy: see `AGENTS.md`.
