import { answerLabel, getRound } from "./questions";
import { answerEmoji, titleFor, type AnswerResult, type Title } from "./scoring";
import type { RoundProgress } from "./client-store";

export type AnsweredItem = {
  questionId: string;
  prompt: string;
  emoji: string;
  label: string;
  result: AnswerResult;
};

export type RoundSummary = {
  round: number;
  answered: AnsweredItem[];
  complete: boolean;
  totalScore: number;
  emojis: string;
  title: Title;
};

export function summarize(round: number, progress: RoundProgress): RoundSummary {
  const qs = getRound(round) ?? [];
  const answered = qs
    .filter((q) => progress[q.id])
    .map((q) => ({
      questionId: q.id,
      prompt: q.prompt,
      emoji: q.emoji,
      label: answerLabel(q, progress[q.id].answer),
      result: progress[q.id],
    }));
  const totalScore = answered.reduce((s, a) => s + a.result.score, 0);
  return {
    round,
    answered,
    complete: answered.length === qs.length && qs.length > 0,
    totalScore,
    emojis: answered.map((a) => answerEmoji(a.result)).join(""),
    title: titleFor(totalScore),
  };
}

export function shareText(s: RoundSummary, url: string): string {
  return `Mainstream #${s.round} ${s.emojis} ${s.title.name}\n${url}`;
}
