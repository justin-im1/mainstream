import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import MuteToggle from "@/components/MuteToggle";
import { APP_NAME, DESCRIPTION } from "@/lib/brand";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${APP_NAME}: how normal are you?`, template: `%s · ${APP_NAME}` },
  description: DESCRIPTION,
  openGraph: {
    title: APP_NAME,
    description: "You vs. everyone. 5 questions a day.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f4f3ef",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <MuteToggle />
        <main className="relative z-10 flex-1 flex flex-col w-full max-w-md mx-auto [container-type:inline-size] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  );
}
