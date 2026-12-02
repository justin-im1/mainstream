import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import RevealView from "@/components/RevealView";
import { getRound, QUESTIONS_PER_ROUND } from "@/lib/questions";
import { currentPhase } from "@/lib/schedule";

export default async function RevealPage({ params }: { params: Promise<{ q: string }> }) {
  const { q } = await params;
  const n = Number(q);
  if (!Number.isInteger(n) || n < 1 || n > QUESTIONS_PER_ROUND) notFound();

  await connection();
  const phase = currentPhase();
  if (phase.phase !== "live") redirect("/");

  const question = getRound(phase.round)![n - 1];
  return <RevealView round={phase.round} number={n} question={question} />;
}
