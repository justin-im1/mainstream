// Local-development stand-in for the database, so the game is playable with
// realistic-looking numbers before Supabase is connected.
// Only used when SUPABASE_* env vars are missing AND NODE_ENV !== "production".
import { validAnswers, findQuestion } from "./questions";
import type { Counts } from "./scoring";

export function isMockMode(): boolean {
  return process.env.NODE_ENV !== "production" && !(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const extra = new Map<string, Counts>(); // votes cast during this dev session

export function mockCounts(questionId: string): Counts {
  const found = findQuestion(questionId);
  if (!found) return {};
  const answers = validAnswers(found.question);
  const rand = rng(hash(questionId));
  const total = 600 + Math.floor(rand() * 1800);
  let weights: number[];
  if (found.question.kind === "slider") {
    const peak = Math.floor(answers.length * (0.35 + rand() * 0.35));
    weights = answers.map((_, i) => Math.exp(-((i - peak) ** 2) / (2 * (1.2 + rand()) ** 2)) + 0.01);
  } else {
    weights = answers.map(() => Math.pow(rand(), 1.6) + 0.04);
  }
  const sum = weights.reduce((a, b) => a + b, 0);
  const out: Counts = {};
  answers.forEach((a, i) => {
    const n = Math.round((weights[i] / sum) * total);
    if (n > 0) out[a] = n;
  });
  for (const [a, n] of Object.entries(extra.get(questionId) ?? {})) out[a] = (out[a] ?? 0) + n;
  return out;
}

export function mockVote(questionId: string, answer: string): Counts {
  const e = extra.get(questionId) ?? {};
  e[answer] = (e[answer] ?? 0) + 1;
  extra.set(questionId, e);
  return mockCounts(questionId);
}

export function mockPlayers(questionIds: string[]): number {
  return questionIds.length ? 1000 + (hash(questionIds[0]) % 2400) : 0;
}
