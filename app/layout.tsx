import type { Metadata, Viewport } from "next";
import { Gochi_Hand, Instrument_Sans, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import MuteToggle from "@/components/MuteToggle";
import { APP_NAME, DESCRIPTION } from "@/lib/brand";
import "./globals.css";

const isans = Instrument_Sans({
  variable: "--font-isans",
  subsets: ["latin"],
});

const iserif = Instrument_Serif({
  variable: "--font-iserif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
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
  title: `${APP_NAME}: how normal are you?`,
  description: DESCRIPTION,
  openGraph: {
    title: APP_NAME,
    description: "You vs. everyone. 5 questions a day.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2eee6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${isans.variable} ${iserif.variable} ${gochi.variable} h-full antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <MuteToggle />
        <main className="relative z-10 flex-1 flex flex-col w-full max-w-md mx-auto px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  );
}
