import { redirect } from "next/navigation";
import { connection } from "next/server";
import ResultsView from "@/components/ResultsView";
import { currentPhase } from "@/lib/schedule";

export default async function ResultsPage() {
  await connection();
  const phase = currentPhase();
  if (phase.phase !== "live") redirect("/");
  return <ResultsView round={phase.round} />;
}
