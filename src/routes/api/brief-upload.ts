import { createFileRoute } from "@tanstack/react-router";

// Receives one /brief file as the raw request body (?group=&name=, header x-brief-key = BRIEF_KEY)
// and writes it to <UPLOAD_DIR>/<id>; its metadata goes to the brief_files table.
const MAX = 50 * 1024 * 1024;
const ALLOWED_MIME =
  /^(image\/|application\/pdf$|application\/postscript$|application\/illustrator$|application\/vnd\.ms-excel$|application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet$|text\/csv$)/;
const ALLOWED_EXT = /\.(png|jpe?g|webp|gif|svg|avif|heic|pdf|ai|eps|xlsx?|csv)$/i;

export const Route = createFileRoute("/api/brief-upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env["BRIEF_KEY"];
        if (!key) return Response.json({ error: "Uploads are not configured" }, { status: 503 });
        if (request.headers.get("x-brief-key") !== key)
          return Response.json({ error: "Forbidden" }, { status: 403 });

        const params = new URL(request.url).searchParams;
        const group = (params.get("group") ?? "").slice(0, 40);
        const name = (params.get("name") ?? "").slice(0, 200);
        const mime = (request.headers.get("content-type") ?? "").slice(0, 120);
        if (
          !group ||
          !name ||
          !request.body ||
          !(ALLOWED_MIME.test(mime) || ALLOWED_EXT.test(name))
        )
          return Response.json({ error: "Bad request" }, { status: 400 });
        if (Number(request.headers.get("content-length") ?? 0) > MAX)
          return Response.json({ error: "Too large" }, { status: 413 });

        const [{ randomUUID }, fs, { Readable, Transform }, { pipeline }, { db, uploadDir }] =
          await Promise.all([
            import("node:crypto"),
            import("node:fs"),
            import("node:stream"),
            import("node:stream/promises"),
            import("@/lib/db.server"),
          ]);
        const dir = uploadDir();
        await fs.promises.mkdir(dir, { recursive: true });
        const id = randomUUID();
        const file = `${dir}/${id}`;
        let size = 0;
        try {
          await pipeline(
            Readable.fromWeb(request.body as import("node:stream/web").ReadableStream),
            new Transform({
              transform(chunk: Buffer, _enc, cb) {
                size += chunk.length;
                cb(size > MAX ? new Error("Too large") : null, chunk);
              },
            }),
            fs.createWriteStream(file),
          );
          await db().execute(
            "INSERT INTO brief_files (id, grp, name, mime, size) VALUES (?, ?, ?, ?, ?)",
            [id, group, name, mime || "application/octet-stream", size],
          );
        } catch (e) {
          await fs.promises.rm(file, { force: true });
          console.error("[brief-upload]", e);
          return Response.json({ error: "Upload failed" }, { status: size > MAX ? 413 : 500 });
        }
        return Response.json({ id, name, group });
      },
    },
  },
});
