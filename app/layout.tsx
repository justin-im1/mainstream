import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import { Suspense } from "react";
import MuteToggle from "@/components/MuteToggle";
import PathMarker from "@/components/PathMarker";
import { TIMEZONE } from "@/lib/schedule";
import { APP_NAME, DESCRIPTION } from "@/lib/brand";
import "./globals.css";

// Bricolage Grotesque: a grotesque with ink traps and quirks, so it has a voice at every size.
// One family does everything: condensed for the big poster words, wider for reading.
const brand = Bricolage_Grotesque({
  variable: "--font-brand",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Are you mainstream?", template: `%s · ${APP_NAME}` },
  description: DESCRIPTION,
  openGraph: {
    title: APP_NAME,
    description: "You vs. everyone. 5 questions a day.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2f0ea",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the "finished today" script sets data-done on <html> before React loads
    <html lang="en" className={`${brand.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-dvh flex flex-col">
        {/* Finished today? Hide the home screen before it paints; it then sends you to your results. */}
        <Script id="done-today" strategy="beforeInteractive">
          {`try{var d=localStorage.getItem("ms:done-date"),t=new Intl.DateTimeFormat("en-CA",{timeZone:${JSON.stringify(TIMEZONE)},year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());if(d===t)document.documentElement.setAttribute("data-done","");else if(localStorage.getItem("ms:started-date")===t)document.documentElement.setAttribute("data-partway","")}catch(e){}document.documentElement.setAttribute("data-path",location.pathname)`}
        </Script>
        <main className="stage relative z-10 flex-1 flex flex-col w-full max-w-md mx-auto [container-type:inline-size] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          {children}
          {/* last in the column, so keyboard users reach the content first; pinned to the column's top-right corner */}
          <MuteToggle />
        </main>
        {/* reads the URL, so it needs its own Suspense boundary with cacheComponents */}
        <Suspense fallback={null}>
          <PathMarker />
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
