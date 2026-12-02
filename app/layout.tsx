import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, Gochi_Hand } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Hills from "@/components/Hills";
import MuteToggle from "@/components/MuteToggle";
import { APP_NAME, DESCRIPTION } from "@/lib/brand";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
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
  title: `${APP_NAME}: are you on par?`,
  description: DESCRIPTION,
  openGraph: {
    title: `${APP_NAME} ⛳`,
    description: "How normal are you? 5 questions a day.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b2e22",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${fraunces.variable} ${gochi.variable} h-full antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <Hills />
        <MuteToggle />
        <main className="relative z-10 flex-1 flex flex-col w-full max-w-md mx-auto px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  );
}
