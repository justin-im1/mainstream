import { answerLabel, getRound, whoPhrase } from "./questions";
import { answerEmoji, tierFor, type AnswerResult, type Tier } from "./scoring";
import { APP_NAME } from "./brand";
import type { RoundProgress } from "./client-store";

export type AnsweredItem = {
  questionId: string;
  prompt: string;
  emoji: string;
  label: string;
  /** "sleep with socks on" */
  who: string;
  result: AnswerResult;
};

export type RoundSummary = {
  round: number;
  answered: AnsweredItem[];
  complete: boolean;
  emojis: string;
  /** Your least common answer: the headline of the results screen */
  rarest: AnsweredItem | null;
  /** Your most common answer */
  commonest: AnsweredItem | null;
  /** How many answers were the most common one */
  withCrowd: number;
  /** The round's fun label */
  tier: Tier;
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
      who: whoPhrase(q, progress[q.id].answer),
      result: progress[q.id],
    }));
  const rarest = answered.reduce<AnsweredItem | null>((m, a) => (!m || a.result.pct < m.result.pct ? a : m), null);
  const commonest = answered.reduce<AnsweredItem | null>(
    (m, a) => (a !== rarest && (!m || a.result.pct > m.result.pct) ? a : m),
    null,
  );
  return {
    round,
    answered,
    complete: answered.length === qs.length && qs.length > 0,
    emojis: answered.map((a) => answerEmoji(a.result)).join(""),
    rarest,
    commonest,
    withCrowd: answered.filter((a) => a.result.isTop).length,
    tier: tierFor(answered.filter((a) => a.result.isTop).length),
  };
}

/** "made their bed" → "made your bed" (for "just like 71% of people, you …") */
export function toYou(who: string): string {
  return who.replace(/\btheir\b/g, "your").replace(/\bthey\b/g, "you");
}

/** "I'm in the 4% who sleep with socks on" */
export function rareLine(item: AnsweredItem): string {
  return `I'm in the ${item.result.pct}% who ${item.who}`;
}

export function shareText(s: RoundSummary, url: string): string {
  const fact = s.rarest ? `\n${rareLine(s.rarest)}` : "";
  return `${APP_NAME} #${s.round}: I'm ${s.tier.article}${s.tier.name}\n${s.emojis}${fact}\n${url}`;
}
