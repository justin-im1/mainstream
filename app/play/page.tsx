import { redirect } from "next/navigation";
import { connection } from "next/server";
import PlayView from "@/components/PlayView";
import Page from "@/components/Page";
import { getRound } from "@/lib/questions";
import { currentPhase } from "@/lib/schedule";

export const metadata = { title: "Play" };

export default async function PlayPage() {
  await connection();
  const phase = currentPhase();
  if (phase.phase !== "live") redirect("/");
  return (
    <Page>
      <PlayView round={phase.round} questions={getRound(phase.round)!} />
    </Page>
  );
}
