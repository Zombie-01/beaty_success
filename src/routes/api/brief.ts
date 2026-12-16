import { createFileRoute } from "@tanstack/react-router";
import { put } from "@vercel/blob";

import { BRIEF_FIELDS } from "@/content/brief";

// Saves one submission of the /brief form as JSON in the Blob store (brief/answers/…).
// Every submit is a new file, so earlier versions are never overwritten.
const IDS = new Set(BRIEF_FIELDS.map((f) => f.id));

type FileRef = { url: string; name: string; group: string };

export const Route = createFileRoute("/api/brief")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env["BRIEF_KEY"];
        if (!key || !process.env["BLOB_READ_WRITE_TOKEN"]) {
          return Response.json({ error: "Not configured" }, { status: 503 });
        }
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
          .filter(
            (f) =>
              typeof f?.url === "string" &&
              f.url.startsWith("https://") &&
              f.url.includes(".blob.vercel-storage.com/"),
          )
          .slice(0, 300)
          .map((f) => ({
            url: f.url,
            name: String(f.name).slice(0, 200),
            group: String(f.group).slice(0, 40),
          }));

        const savedAt = new Date().toISOString();
        const blob = await put(
          `brief/answers/${savedAt.replace(/[:.]/g, "-")}.json`,
          JSON.stringify({ savedAt, answers, files }, null, 2),
          { access: "public", addRandomSuffix: true, contentType: "application/json" },
        );
        return Response.json({ ok: true, savedAt, url: blob.url });
      },
    },
  },
});
