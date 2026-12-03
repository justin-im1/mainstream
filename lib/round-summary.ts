import { answerLabel, getRound, whoPhrase, type Question } from "./questions";
import { binFor } from "./bins";
import { tierFor, type AnswerResult, type Tier } from "./scoring";
import { squares } from "./groups";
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
  /** Your least common answer: the headline of the results screen */
  rarest: AnsweredItem | null;
  /** Your most common answer */
  commonest: AnsweredItem | null;
  /** How many answers were the most common one */
  withCrowd: number;
  /** The round’s fun label */
  tier: Tier;
};

/** Sliders describe your range ("think 6–10 min late is still on time"), matching how rarity is scored. */
function whoFor(q: Question, answer: string): string {
  if (q.kind !== "slider" || !q.who) return whoPhrase(q, answer);
  return q.who.replace("{x}", binFor(q, Number(answer)).label);
}

export function summarize(round: number, progress: RoundProgress): RoundSummary {
  const qs = getRound(round) ?? [];
  const answered = qs
    .filter((q) => progress[q.id])
    .map((q) => ({
      questionId: q.id,
      prompt: q.prompt,
      emoji: q.emoji,
      label: answerLabel(q, progress[q.id].answer),
      who: whoFor(q, progress[q.id].answer),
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

/** "I’m in the 4% who sleep with socks on" */
export function rareLine(item: AnsweredItem): string {
  return `I’m in the ${item.result.pct}% who ${item.who}`;
}

/**
 * Mainstream No. 2: I’m a Plot Twist
 * 🟦🟦🟦🟦🟦🟦⬛⬛⬛⬛
 * …one row per question: blue is the share of people who answered like you
 * I’m in the 8% who slept 5 hrs last night
 */
export function shareText(s: RoundSummary, url: string): string {
  const rows = s.answered.map((a) => squares(a.result.pct)).join("\n");
  const fact = s.rarest ? `\n${rareLine(s.rarest)}` : "";
  return `${APP_NAME} Day ${s.round}: I’m ${s.tier.article}${s.tier.name}\n${rows}${fact}\n${url}`;
}
