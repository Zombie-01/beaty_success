import { createFileRoute } from "@tanstack/react-router";

import { ADMIN_COOKIE } from "@/lib/admin";

// Downloads one /brief upload (?id=) for a logged-in admin.
export const Route = createFileRoute("/api/admin-file")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cookie = (request.headers.get("cookie") ?? "")
          .split(/;\s*/)
          .find((c) => c.startsWith(`${ADMIN_COOKIE}=`))
          ?.slice(ADMIN_COOKIE.length + 1);
        const { adminKeyMatches } = await import("@/lib/admin.server");
        if (!adminKeyMatches(cookie ? decodeURIComponent(cookie) : undefined))
          return new Response("Forbidden", { status: 403 });

        const id = new URL(request.url).searchParams.get("id") ?? "";
        if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Bad request", { status: 400 });
        const { db, uploadDir } = await import("@/lib/db.server");
        const [rows] = await db().execute("SELECT name, mime, size FROM brief_files WHERE id = ?", [
          id,
        ]);
        const row = (rows as { name: string; mime: string; size: number }[])[0];
        if (!row) return new Response("Not found", { status: 404 });

        const fs = await import("node:fs");
        const { Readable } = await import("node:stream");
        const stream = Readable.toWeb(fs.createReadStream(`${uploadDir()}/${id}`));
        return new Response(stream as ReadableStream, {
          headers: {
            "content-type": row.mime,
            "content-length": String(row.size),
            "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.name)}`,
            "cache-control": "private, no-store",
          },
        });
      },
    },
  },
});
