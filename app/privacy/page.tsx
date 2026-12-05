import Link from "next/link";
import Page from "@/components/Page";
import { APP_NAME, CONTACT_EMAIL } from "@/lib/brand";

export const metadata = { title: "Privacy" };

/** Each point is one short, plain answer to "what happens to my data?" */
const POINTS: { title: string; body: string }[] = [
  {
    title: "Your answers",
    body: "We save each answer with a random player ID your browser makes up, so each device counts once. It isn’t linked to your name, email, phone or any account.",
  },
  {
    title: "What others see",
    body: "Everyone sees the totals, like “71% said yes”. Nobody sees anyone’s individual answers.",
  },
  {
    title: "Your IP address",
    body: "To stop spam, we save a scrambled version of it with each answer, never the address itself. Like any website, our host may briefly log it too.",
  },
  {
    title: "On your device",
    body: "Your progress, results, sound setting and player ID are saved in your browser. Clearing site data removes them there and starts you fresh; answers already counted stay in the totals.",
  },
  {
    title: "How long",
    body: "We keep answers so the results stay up. Since we don’t know who you are, we can’t look up or delete one person’s answers.",
  },
  {
    title: "Analytics",
    body: "We count page visits with Vercel Web Analytics. It uses no cookies and doesn’t follow you to other sites.",
  },
  {
    title: "Who handles it",
    body: "The site runs on Vercel and answers are stored with Supabase, both in the US. We never sell your data or use it for ads.",
  },
  {
    title: "Kids",
    body: `${APP_NAME} isn’t meant for kids under 13, and we don’t knowingly collect anything from them.`,
  },
];

export default function PrivacyPage() {
  return (
    <Page>
      <div className="flex items-center h-10">
        <Link href="/" aria-label="Back to home" className="h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/60 hover:text-ink">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
      </div>

      <header className="mt-[min(1.6rem,2dvh)]">
        <p className="meta">Updated December 4, 2026</p>
        {/* one line: "PRIVACY." is about 2.9em wide in .mega */}
        <h1 className="mega uppercase mt-3 whitespace-nowrap text-[min(calc(100cqw/3.1),7.5rem)]">
          Privacy<span className="text-accent">.</span>
        </h1>
        <p className="display mt-4 text-[1.45rem] leading-[1.12] text-balance">
          No accounts, no names, no cookies, no ads. Your answers aren’t tied to who you are.
        </p>
      </header>

      <dl className="mt-8 border-b hairline">
        {POINTS.map((p) => (
          <div key={p.title} className="border-t hairline py-4">
            <dt className="meta !text-ink">{p.title}</dt>
            <dd className="mt-1.5 text-[16px] leading-snug text-ink/75 text-pretty">{p.body}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 pb-10 text-[15px] text-ink/60 text-pretty">
        {APP_NAME} is just for fun: results reflect whoever played, not the whole world. If this page changes, we’ll
        update the date above.
        {CONTACT_EMAIL && (
          <>
            {" "}Questions or requests?{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="link">
              {CONTACT_EMAIL}
            </a>
          </>
        )}
      </p>
    </Page>
  );
}
