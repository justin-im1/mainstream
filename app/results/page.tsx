import { redirect } from "next/navigation";
import { connection } from "next/server";
import ResultsView from "@/components/ResultsView";
import Page from "@/components/Page";
import { currentPhase } from "@/lib/schedule";

export const metadata = { title: "Your results" };

export default async function ResultsPage() {
  await connection();
  const phase = currentPhase();
  if (phase.phase !== "live") redirect("/");
  return (
    <Page>
      <ResultsView round={phase.round} />
    </Page>
  );
}
