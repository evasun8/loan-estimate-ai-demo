import { getClientIp, isRateLimited } from "@/lib/rateLimit";

// Protects against abuse/cost-runaway — this proxy route is the only layer
// that ever sees the real client IP (the backend only ever sees requests
// from this Next.js server itself).
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;

export async function POST(request: Request) {
    const ip = getClientIp(request);
    if (isRateLimited(ip, RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_MS)) {
        return Response.json(
            { error: { code: "rate_limited", message: "Too many requests, please try again in a minute." } },
            { status: 429 }
        );
    }

    const body = await request.json();

    const backendRes = await fetch(`${process.env.BACKEND_URL}/api/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body)
    })

    const data = await backendRes.json();
    return Response.json(data, {status: backendRes.status})
}