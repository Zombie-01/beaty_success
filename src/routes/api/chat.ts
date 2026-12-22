import { createFileRoute } from "@tanstack/react-router";

import { applyOverrides, PRODUCTS } from "@/content/products";
import { SITE } from "@/content/site";
import { formatMNT } from "@/lib/format";

// Gemini on Vertex AI (express mode, API key). Set VERTEX_API_KEY in the cPanel Node app env.
// Without it the widget answers from its built-in FAQ. Every question is logged for /admin/chats.
const MODEL = "gemini-2.5-flash";

const systemPrompt = () => {
  const catalogue = PRODUCTS.filter((p) => !p.soldOut)
    .map(
      (p) =>
        `- ${p.brand} ${p.name} (${p.concentration.en}): ${p.variants
          .map(
            (v) =>
              `${v.label} ${formatMNT(v.priceMnt)}${v.compareAtMnt ? ` (was ${formatMNT(v.compareAtMnt)})` : ""}`,
          )
          .join(
            ", ",
          )}. ${p.families.length ? `Notes: ${[...p.notes.top, ...p.notes.heart, ...p.notes.base].join(", ")}.` : p.short.en} /product/${p.slug}`,
    )
    .join("\n");

  return `You are the friendly fragrance and beauty advisor of ${SITE.name} Mongolia, a French perfume and cosmetics boutique in Ulaanbaatar.
Reply in the customer's language (Mongolian Cyrillic or English). Keep answers short (2-5 sentences).
Recommend only products from the catalogue below, with their price. Never invent products, prices, stock or discounts.
If unsure, or for orders, ask the customer to call ${SITE.phone} or message us on Facebook (${SITE.facebook}).
Address: ${SITE.address?.en ?? "-"}. Hours: ${SITE.hours?.en ?? "-"}.

Catalogue (while stocks last; "was" marks a sale price):
${catalogue}`;
};

async function logChat(question: string, answer: string | null) {
  if (!process.env["DB_NAME"]) return;
  try {
    const { db } = await import("@/lib/db.server");
    await db().execute("INSERT INTO chat_messages (question, answer) VALUES (?, ?)", [
      question.slice(0, 2000),
      answer,
    ]);
  } catch (e) {
    console.error("[chat log]", e);
  }
}

type Msg = { role: "user" | "assistant"; text: string };

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => null)) as { messages?: Msg[] } | null;
        const messages = (body?.messages ?? [])
          .filter(
            (m) => (m.role === "user" || m.role === "assistant") && typeof m.text === "string",
          )
          .slice(-12)
          .map((m) => ({
            role: m.role === "user" ? "user" : "model",
            parts: [{ text: m.text.slice(0, 2000) }],
          }));
        if (!messages.length || messages.at(-1)!.role !== "user") {
          return Response.json({ error: "Bad request" }, { status: 400 });
        }
        const question = messages.at(-1)!.parts[0]!.text;

        const { allowSubmission } = await import("@/lib/spam.server");
        if (!allowSubmission("chat", 30))
          return Response.json({ error: "Slow down" }, { status: 429 });

        const key = process.env["VERTEX_API_KEY"];
        if (!key) {
          await logChat(question, null);
          return Response.json({ error: "Chat is not configured" }, { status: 503 });
        }
        const { loadOverrides } = await import("@/lib/catalog.server");
        applyOverrides(await loadOverrides());

        const res = await fetch(
          `https://aiplatform.googleapis.com/v1/publishers/google/models/${MODEL}:generateContent?key=${key}`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt() }] },
              contents: messages,
              generationConfig: { maxOutputTokens: 1024, temperature: 0.5 },
            }),
          },
        );
        if (!res.ok) {
          console.error("vertex", res.status, await res.text());
          await logChat(question, null);
          return Response.json({ error: "Upstream error" }, { status: 502 });
        }
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
        await logChat(question, text || null);
        return Response.json({ text });
      },
    },
  },
});
