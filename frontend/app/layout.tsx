import type { Metadata } from "next";
import { Geist_Mono, Inter, Noto_Sans_SC } from "next/font/google";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { siteConfig } from "@/lib/site.config";
import "./globals.css";

// Inter: clean, modern, highly legible sans for Latin text — the standard
// choice for professional fintech/SaaS UIs. Noto Sans SC provides
// matching-weight CJK glyphs so Chinese copy doesn't fall back to a
// mismatched system font.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `贷款计算器 | 贷款估算助手 by ${siteConfig.name} Mortgage Loan Officer`,
  description: `双语房贷计算器，配备AI咨询助手 — 由持牌贷款专员 ${siteConfig.name}（NMLS #${siteConfig.nmlsId}）提供。Bilingual mortgage loan calculator with AI assistant by ${siteConfig.name}, Mortgage Loan Officer.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-demo={siteConfig.isDemo ? "true" : undefined}
      className={`${inter.variable} ${notoSansSC.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
