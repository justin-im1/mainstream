import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import QuestionView from "@/components/QuestionView";
import Page from "@/components/Page";
import { getRound, QUESTIONS_PER_ROUND } from "@/lib/questions";
import { currentPhase } from "@/lib/schedule";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ q: string }> }): Promise<Metadata> {
  const { q } = await params;
  return { title: `Question ${q}` };
}

export default async function PlayPage({ params }: { params: Promise<{ q: string }> }) {
  const { q } = await params;
  // only "1".."5": no "01", "1.0" or "1e0"
  if (!/^[1-9]$/.test(q) || Number(q) > QUESTIONS_PER_ROUND) notFound();
  const n = Number(q);

  await connection();
  const phase = currentPhase();
  if (phase.phase !== "live") redirect("/");

  const question = getRound(phase.round)![n - 1];
  return (
    <Page>
      <QuestionView round={phase.round} number={n} question={question} />
    </Page>
  );
}
