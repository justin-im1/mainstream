"use client";

import type { AnswerResult } from "./scoring";
import { getRound } from "./questions";
import { todayInZone } from "./schedule";
import { getItem, setItem } from "./storage";

const DEVICE_KEY = "ms:device";
/** The date (in the game's timezone) you last finished a round: lets the home page hide itself before it paints. */
export const DONE_DATE_KEY = "ms:done-date";
/** The date you last started a round: mid-game players are sent back to their questions, not shown home. */
export const STARTED_DATE_KEY = "ms:started-date";
const roundKey = (round: number) => `ms:v1:round:${round}`;

/** Seed votes (the private /seed link) get their own id, so a friend who seeds still plays for real on the day. */
const SEED_DEVICE_KEY = "ms:seed-device";

export function getDeviceId(key: string = DEVICE_KEY): string {
  let id = getItem(key);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : // older browsers: a v4-shaped id, since the server only accepts UUIDs
          "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            return (c === "x" ? r : (r & 3) | 8).toString(16);
          });
    setItem(key, id);
  }
  return id;
}

export type RoundProgress = Record<string, AnswerResult>;

function isResult(v: unknown): v is AnswerResult {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.answer === "string" &&
    typeof r.total === "number" &&
    typeof r.pct === "number" &&
    typeof r.isTop === "boolean" &&
    !!r.counts &&
    typeof r.counts === "object" &&
    Object.values(r.counts as object).every((n) => typeof n === "number")
  );
}

/** Your saved answers for a round. Anything malformed (or for a question not in this round) is dropped, never trusted. */
export function getProgress(round: number): RoundProgress {
  const ids = new Set((getRound(round) ?? []).map((q) => q.id));
  let raw: unknown;
  try {
    raw = JSON.parse(getItem(roundKey(round)) || "{}");
  } catch {
    return {};
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: RoundProgress = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (ids.has(id) && isResult(v)) out[id] = v;
  }
  return out;
}

const startedKey = (round: number) => `ms:v1:started:${round}`;

/**
 * Tapping "Play today's five" starts the round: from then on there's no going back to the
 * home screen (it sends you to your next question), even before you've answered anything.
 */
export function markStarted(round: number) {
  setItem(startedKey(round), "1");
  setItem(STARTED_DATE_KEY, todayInZone());
  // hides the home screen straight away if you press Back (see the data-partway rule in globals.css)
  document.documentElement.setAttribute("data-partway", "");
}

/** Has this round been started (Play tapped or anything answered) on this device? */
export function hasStarted(round: number): boolean {
  return getItem(startedKey(round)) === "1" || Object.keys(getProgress(round)).length > 0;
}

export function saveAnswer(round: number, questionId: string, result: AnswerResult) {
  const p = getProgress(round);
  p[questionId] = result;
  setItem(roundKey(round), JSON.stringify(p));
  setItem(STARTED_DATE_KEY, todayInZone());
  const html = document.documentElement;
  if (Object.keys(p).length >= (getRound(round)?.length ?? 5)) {
    setItem(DONE_DATE_KEY, todayInZone());
    html.removeAttribute("data-partway");
    html.setAttribute("data-done", "");
  } else {
    html.setAttribute("data-partway", "");
  }
}

/** The first question (1-based) in this round you haven't answered, or null if you've answered them all. */
export function firstUnanswered(round: number): number | null {
  const p = getProgress(round);
  const i = (getRound(round) ?? []).findIndex((q) => !p[q.id]);
  return i === -1 ? null : i + 1;
}

export type VoteResponse = { answer: string; counts: Record<string, number> };

/** Thrown with a message that's safe to show the player. */
export class VoteError extends Error {
  constructor(message: string, readonly kind: "closed" | "network" | "server") {
    super(message);
  }
}

export async function castVote(questionId: string, answer: string, seedKey?: string): Promise<VoteResponse> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12_000);
  let res: Response;
  try {
    res = await fetch("/api/vote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ questionId, answer, deviceId: getDeviceId(seedKey ? SEED_DEVICE_KEY : DEVICE_KEY), seedKey }),
      signal: ctrl.signal,
    });
  } catch {
    throw new VoteError("Couldn’t reach the crowd. Check your connection and try again.", "network");
  } finally {
    clearTimeout(timer);
  }
  const data = (await res.json().catch(() => null)) as Partial<VoteResponse> & { error?: string } | null;
  if (res.status === 403) throw new VoteError("A new day just started, so these questions closed.", "closed");
  if (res.status === 429) throw new VoteError("Whoa, slow down! Try again in a minute.", "server");
  if (!res.ok || !data || typeof data.answer !== "string" || !data.counts || typeof data.counts !== "object") {
    throw new VoteError("Something went wrong counting your answer. Try again.", "server");
  }
  return data as VoteResponse;
}
