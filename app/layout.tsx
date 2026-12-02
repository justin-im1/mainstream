import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import MuteToggle from "@/components/MuteToggle";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Mainstream: Go with the flow",
  description: "A daily game where you try to give the most common answer. Think like everyone else.",
  openGraph: {
    title: "Mainstream 🌊",
    description: "Can you think like everyone else? 5 questions a day.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a1a4a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <MuteToggle />
        <main className="flex-1 flex flex-col w-full max-w-md mx-auto px-5 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))]">
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  );
}
