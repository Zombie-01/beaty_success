import { timingSafeEqual } from "node:crypto";

export function adminKeyMatches(candidate: string | undefined) {
  const key = process.env["ADMIN_KEY"];
  if (!key || !candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}
