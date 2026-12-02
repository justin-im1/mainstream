import type { Metadata } from "next";
import SeedView from "@/components/SeedView";
import Page from "@/components/Page";
import { ROUNDS } from "@/lib/questions";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function SeedPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  const ok = !!process.env.SEED_KEY && key === process.env.SEED_KEY;

  if (!ok) {
    return (
      <div className="flex-1 grid place-items-center text-center">
        <p className="text-xl font-black">This link isn’t valid.</p>
      </div>
    );
  }
  return (
    <Page>
      <SeedView seedKey={key!} rounds={ROUNDS} />
    </Page>
  );
}
