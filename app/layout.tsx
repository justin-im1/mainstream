import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Gochi_Hand } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import MuteToggle from "@/components/MuteToggle";
import Water from "@/components/Water";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

const gochi = Gochi_Hand({
  variable: "--font-gochi",
  subsets: ["latin"],
  weight: "400",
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
  themeColor: "#0a1b4d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${gochi.variable} h-full antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <Water />
        <MuteToggle />
        <main className="relative z-10 flex-1 flex flex-col w-full max-w-md mx-auto px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  );
}
