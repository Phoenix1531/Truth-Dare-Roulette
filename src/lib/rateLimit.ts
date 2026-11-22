/**
 * Tiny fixed-window rate limiter kept in server memory. Fine for a single app
 * instance (how Embarko runs it); a restart simply resets the counters.
 */
const hits = new Map<string, number[]>();

export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  // Keep memory bounded if the server sees many visitors.
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  return true;
}

/**
 * Best-effort client IP behind a proxy, only used to key the limiter. Takes the
 * last X-Forwarded-For entry (appended by the hosting proxy); earlier entries are
 * whatever the client sent, so trusting the first would let spammers rotate fake IPs.
 */
export function clientIp(req: Request): string {
  const chain = req.headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return chain?.at(-1) || req.headers.get("x-real-ip") || "unknown";
}

/** True when `key` has already used `limit` hits in the window. Doesn't record a hit. */
export function isLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  return (hits.get(key) ?? []).filter((t) => now - t < windowMs).length >= limit;
}

/** Records one hit for `key` without a limit check (e.g. only counting failures). */
export function record(key: string): void {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < 24 * 60 * 60 * 1000);
  list.push(now);
  hits.set(key, list);
}
