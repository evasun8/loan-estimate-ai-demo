import { getClientIp, isRateLimited } from "@/lib/rateLimit";
import { siteConfig } from "@/lib/site.config";

const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_MS = 60_000;

// Server-only — the inbox that receives form submissions, deliberately kept
// separate from siteConfig's public-facing NEXT_PUBLIC_CONTACT_EMAIL so it
// never gets inlined into the client bundle.
const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL ?? "contact@example.com";
// The site's own domain is verified in Resend; falls back to Resend's shared
// testing domain if RESEND_FROM_EMAIL isn't set.
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";

interface ContactFormBody {
  name: string;
  email: string;
  phone?: string;
  message: string;
  // Honeypot — a field real users never see or fill in. Bots that
  // auto-fill every form field will trip this, and we silently discard
  // the submission without telling them it was detected.
  company?: string;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(ip, RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_MS)) {
    return Response.json(
      { error: { code: "rate_limited", message: "Too many requests, please try again in a minute." } },
      { status: 429 }
    );
  }

  const body: ContactFormBody = await request.json();

  if (body.company) {
    // Honeypot tripped — pretend success so the bot doesn't learn anything.
    return Response.json({ success: true });
  }

  if (!body.name?.trim() || !body.email?.trim() || !body.message?.trim()) {
    return Response.json(
      { error: { code: "invalid_request", message: "Name, email, and message are required." } },
      { status: 400 }
    );
  }

  const resendRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `Loan Estimate Assistant <${RESEND_FROM_EMAIL}>`,
      to: [CONTACT_TO_EMAIL],
      reply_to: body.email,
      subject: `New inquiry from ${body.name} (via ${siteConfig.siteUrl.replace(/^https?:\/\//, "")})`,
      text: `Name: ${body.name}\nEmail: ${body.email}\nPhone: ${body.phone || "(not provided)"}\n\nMessage:\n${body.message}`,
    }),
  });

  if (!resendRes.ok) {
    const errText = await resendRes.text();
    console.error("Resend API error:", resendRes.status, errText);
    return Response.json(
      { error: { code: "send_failed", message: "Failed to send message. Please try again or contact directly by phone." } },
      { status: 502 }
    );
  }

  return Response.json({ success: true });
}
