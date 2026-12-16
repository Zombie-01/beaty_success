import { createFileRoute } from "@tanstack/react-router";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

// Issues short-lived client-upload tokens for /brief. Files go straight from the browser to the
// public Vercel Blob store (no 4.5 MB function body limit). Gated by BRIEF_KEY (?k= on the page link).
const ALLOWED = [
  "image/*",
  "application/pdf",
  "application/postscript", // .ai / .eps
  "application/illustrator",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
];

export const Route = createFileRoute("/api/brief-upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env["BRIEF_KEY"];
        if (!key || !process.env["BLOB_READ_WRITE_TOKEN"]) {
          return Response.json({ error: "Uploads are not configured" }, { status: 503 });
        }
        const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
        if (!body) return Response.json({ error: "Bad request" }, { status: 400 });
        try {
          const result = await handleUpload({
            body,
            request,
            onBeforeGenerateToken: async (pathname, clientPayload) => {
              if (clientPayload !== key) throw new Error("Forbidden");
              if (!pathname.startsWith("brief/files/")) throw new Error("Bad path");
              return {
                allowedContentTypes: ALLOWED,
                maximumSizeInBytes: 50 * 1024 * 1024,
                addRandomSuffix: true,
              };
            },
          });
          return Response.json(result);
        } catch (e) {
          return Response.json({ error: (e as Error).message }, { status: 400 });
        }
      },
    },
  },
});
