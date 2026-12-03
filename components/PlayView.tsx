"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import QuestionView from "./QuestionView";
import { firstUnanswered } from "@/lib/client-store";
import type { Question } from "@/lib/questions";

/**
 * Today's five on one page: each question (and its reveal) takes the stage in turn,
 * with no page change in between. You pick up at your first unanswered question.
 */
export default function PlayView({ round, questions }: { round: number; questions: Question[] }) {
  const router = useRouter();
  // which question is on stage (1-based); null until we've read your progress
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    const first = firstUnanswered(round);
    if (first === null) {
      router.replace("/results");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setN(first);
  }, [round, router]);

  if (n === null) return <div className="flex-1" />;

  function next() {
    if (n === null) return;
    if (n >= questions.length) return router.push("/results");
    setN(n + 1);
    window.scrollTo({ top: 0 });
  }

  // keyed by question, so each one arrives fresh with its own entrance
  return <QuestionView key={questions[n - 1].id} round={round} number={n} question={questions[n - 1]} onNext={next} />;
}
