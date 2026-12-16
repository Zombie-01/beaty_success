import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Visitor submissions go to the cPanel MySQL database (see db/schema.sql). Insert-only:
// nothing here reads rows back to the browser.
const inquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(255).nullable(),
  phone: z.string().trim().max(40).nullable(),
  topic: z.string().trim().min(1).max(60),
  message: z.string().trim().min(1).max(3000),
  language: z.enum(["en", "mn"]),
});

const orderSchema = z.object({
  customer_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(4).max(40),
  email: z.string().trim().max(255).nullable(),
  delivery_address: z.string().trim().max(500).nullable(),
  notes: z.string().trim().max(1000).nullable(),
  items: z
    .array(
      z.object({
        slug: z.string().max(120),
        name: z.string().max(200),
        variant: z.string().max(120).nullable().optional(),
        qty: z.number().int().min(1).max(99),
        unit_price_mnt: z.number().int().min(0),
      }),
    )
    .min(1)
    .max(50),
  subtotal_mnt: z.number().int().min(0),
});

export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator(inquirySchema)
  .handler(async ({ data: d }) => {
    const { db } = await import("./db.server");
    await db().execute(
      "INSERT INTO inquiries (name, email, phone, topic, message, language) VALUES (?, ?, ?, ?, ?, ?)",
      [d.name, d.email, d.phone, d.topic, d.message, d.language],
    );
    return { ok: true };
  });

export const submitOrderRequest = createServerFn({ method: "POST" })
  .inputValidator(orderSchema)
  .handler(async ({ data: d }) => {
    const { db } = await import("./db.server");
    await db().execute(
      "INSERT INTO order_requests (customer_name, phone, email, delivery_address, notes, items, subtotal_mnt) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        d.customer_name,
        d.phone,
        d.email,
        d.delivery_address,
        d.notes,
        JSON.stringify(d.items),
        d.subtotal_mnt,
      ],
    );
    return { ok: true };
  });
