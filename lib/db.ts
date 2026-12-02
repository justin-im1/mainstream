// Server-only database access. Never import this from a "use client" file:
// it uses the Supabase service-role key, which must stay secret.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Counts } from "./scoring";
import { isMockMode, mockCounts, mockPlayers } from "./mock";

let client: SupabaseClient | null = null;

export function isDbConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function db(): SupabaseClient {
  if (!isDbConfigured()) {
    throw new Error("Database not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }
  client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

/** Vote counts for several questions: { questionId: { answer: n } } */
export async function getCounts(questionIds: string[]): Promise<Record<string, Counts>> {
  if (isMockMode()) return Object.fromEntries(questionIds.map((id) => [id, mockCounts(id)]));
  const out: Record<string, Counts> = Object.fromEntries(questionIds.map((id) => [id, {}]));
  if (!isDbConfigured() || questionIds.length === 0) return out;
  const { data, error } = await db().rpc("question_counts", { qids: questionIds });
  if (error) throw error;
  for (const row of (data ?? []) as { question_id: string; answer: string; n: number }[]) {
    (out[row.question_id] ??= {})[row.answer] = Number(row.n);
  }
  return out;
}

/** Distinct players across a set of questions. Returns 0 if the DB isn't set up yet. */
export async function getPlayerCount(questionIds: string[]): Promise<number> {
  if (isMockMode()) return mockPlayers(questionIds);
  if (!isDbConfigured() || questionIds.length === 0) return 0;
  const { data, error } = await db().rpc("player_count", { qids: questionIds });
  if (error) {
    console.error("player_count failed", error);
    return 0;
  }
  return Number(data ?? 0);
}
