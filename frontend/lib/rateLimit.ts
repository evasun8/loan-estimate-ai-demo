// Simple in-memory per-IP rate limiter, shared across API proxy routes.
// Suitable for a single Node.js server process (not distributed/serverless).
const requestLog = new Map<string, number[]>();

export function isRateLimited(
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(key) ?? []).filter(
    (t) => now - t < windowMs
  );
  const limited = timestamps.length >= maxRequests;
  if (!limited) {
    timestamps.push(now);
  }
  requestLog.set(key, timestamps);
  return limited;
}

export function getClientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
