import { getRequestIP } from "@tanstack/react-start/server";

// ponytail: in-memory, per process. Fine for one Passenger instance; move to MySQL if it scales out.
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60_000;

/** False when this visitor sent more than `max` submissions of `kind` in 10 minutes. */
export function allowSubmission(kind: string, max = 5) {
  const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
  const key = `${kind}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW);
  // Unknown IPs share one bucket, so give it more room.
  if (recent.length >= (ip === "unknown" ? max * 6 : max)) return false;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}
