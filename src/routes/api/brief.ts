import { createFileRoute } from "@tanstack/react-router";

import { BRIEF_FIELDS } from "@/content/brief";

// Saves one submission of the /brief form to the brief_submissions table (cPanel MySQL).
// Every submit is a new row, so earlier versions are never overwritten.
const IDS = new Set(BRIEF_FIELDS.map((f) => f.id));
const UUID = /^[0-9a-f-]{36}$/;

type FileRef = { id: string; name: string; group: string };

export const Route = createFileRoute("/api/brief")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env["BRIEF_KEY"];
        if (!key) return Response.json({ error: "Not configured" }, { status: 503 });
        const body = (await request.json().catch(() => null)) as {
          key?: string;
          answers?: Record<string, unknown>;
          files?: FileRef[];
        } | null;
        if (!body || body.key !== key)
          return Response.json({ error: "Forbidden" }, { status: 403 });

        const answers: Record<string, string> = {};
        for (const [id, v] of Object.entries(body.answers ?? {})) {
          if (IDS.has(id) && typeof v === "string" && v.trim()) answers[id] = v.slice(0, 5000);
        }
        const files = (Array.isArray(body.files) ? body.files : [])
          .filter((f) => typeof f?.id === "string" && UUID.test(f.id))
          .slice(0, 300)
          .map((f) => ({
            id: f.id,
            name: String(f.name).slice(0, 200),
            group: String(f.group).slice(0, 40),
          }));

        const { db } = await import("@/lib/db.server");
        await db().execute("INSERT INTO brief_submissions (answers, files) VALUES (?, ?)", [
          JSON.stringify(answers),
          JSON.stringify(files),
        ]);
        return Response.json({ ok: true });
      },
    },
  },
});
