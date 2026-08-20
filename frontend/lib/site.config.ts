// Central source of truth for identity/branding values that differ between
// the real production site and a de-identified public demo deployment.
// All defaults below are placeholders — the real business fills these in via
// NEXT_PUBLIC_* env vars on its own deployment only (never committed).
// See PORTFOLIO_PLAN.md P-11.
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_LOAN_OFFICER_NAME ?? "Jane Doe",
  nameInitials: process.env.NEXT_PUBLIC_LOAN_OFFICER_INITIALS ?? "JD",
  nmlsId: process.env.NEXT_PUBLIC_NMLS_ID ?? "0000000",
  companyNmlsId: process.env.NEXT_PUBLIC_COMPANY_NMLS_ID ?? "0000000",
  companyName: process.env.NEXT_PUBLIC_COMPANY_NAME ?? "Example Mortgage Co.",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "555-000-0000",
  phoneTel: process.env.NEXT_PUBLIC_CONTACT_PHONE_TEL ?? "+15550000000",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@example.com",
  websiteUrl: process.env.NEXT_PUBLIC_COMPANY_WEBSITE_URL ?? "https://example.com",
  websiteDisplay: process.env.NEXT_PUBLIC_COMPANY_WEBSITE_DISPLAY ?? "www.example.com",
  calendlyUrl: process.env.NEXT_PUBLIC_CALENDLY_URL ?? "https://calendly.com/example/15",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://example-loan-demo.vercel.app",
  wechatQrSrc: process.env.NEXT_PUBLIC_WECHAT_QR_SRC ?? "/wechat-qr-placeholder.svg",
  // Flips on a visually distinct theme (see globals.css `[data-demo]` rules)
  // so the de-identified demo is never visually confusable with the real site.
  isDemo: process.env.NEXT_PUBLIC_IS_DEMO === "true",
};
