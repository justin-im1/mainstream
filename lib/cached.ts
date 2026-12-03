// Numbers shown to everyone (not per-player), reused for 30 seconds instead of recounted on
// every page view. During a spike this turns thousands of database counts a minute into a
// couple. Votes are never cached: each player's reveal always uses live counts.
import { cacheLife } from "next/cache";
import { getCounts, getPlayerCount } from "./db";
import type { Counts } from "./scoring";

const THIRTY_SECONDS = { stale: 30, revalidate: 30, expire: 300 };

/** How many people have played these questions (home: "people in today's crowd"). */
export async function cachedPlayerCount(questionIds: string[]): Promise<number> {
  "use cache";
  cacheLife(THIRTY_SECONDS);
  return getPlayerCount(questionIds);
}

/** Vote counts per answer (yesterday's results, the home teaser). */
export async function cachedCounts(questionIds: string[]): Promise<Record<string, Counts>> {
  "use cache";
  cacheLife(THIRTY_SECONDS);
  return getCounts(questionIds);
}
