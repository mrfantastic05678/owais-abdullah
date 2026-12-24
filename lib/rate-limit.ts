/**
 * Fixed-window, in-memory rate limiter shared by the API routes and server
 * actions. Each serverless instance keeps its own counters, so this slows abuse
 * down rather than enforcing an exact global limit.
 */
const windows = new Map<string, { count: number; resetAt: number }>();
const MAX_TRACKED_KEYS = 5_000;

function dropExpired(now: number) {
  for (const [key, entry] of windows) {
    if (now > entry.resetAt) windows.delete(key);
  }
}

/** Returns true when the caller is over the limit. */
export function checkRateLimit(
  key: string,
  maxRequests: number = 20,
  windowMs: number = 60_000
): boolean {
  const now = Date.now();
  const entry = windows.get(key);
  if (!entry || now > entry.resetAt) {
    if (windows.size >= MAX_TRACKED_KEYS) dropExpired(now);
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > maxRequests;
}

export function getClientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}
