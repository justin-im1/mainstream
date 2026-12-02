"use client";

import type { AnswerResult } from "./scoring";

const DEVICE_KEY = "ms:device";
const roundKey = (round: number) => `ms:v1:round:${round}`;

export function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export type RoundProgress = Record<string, AnswerResult>;

export function getProgress(round: number): RoundProgress {
  try {
    return JSON.parse(localStorage.getItem(roundKey(round)) || "{}") as RoundProgress;
  } catch {
    return {};
  }
}

export function saveAnswer(round: number, questionId: string, result: AnswerResult) {
  const p = getProgress(round);
  p[questionId] = result;
  localStorage.setItem(roundKey(round), JSON.stringify(p));
}

export type VoteResponse = { answer: string; counts: Record<string, number> };

export async function castVote(questionId: string, answer: string, seedKey?: string): Promise<VoteResponse> {
  const res = await fetch("/api/vote", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ questionId, answer, deviceId: getDeviceId(), seedKey }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data as VoteResponse;
}
