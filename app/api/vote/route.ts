import { createHash } from "node:crypto";
import { db, getCounts, isDbConfigured } from "@/lib/db";
import { findQuestion, validAnswers } from "@/lib/questions";
import { currentPhase } from "@/lib/schedule";
import { isMockMode, mockVote } from "@/lib/mock";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Generous on purpose: mobile carriers put many phones behind one public IP, and a viral spike
// must not block real players. This only stops scripts; one vote per device per question still holds.
const MAX_VOTES_PER_IP_PER_MINUTE = 600;

function err(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  if (isMockMode()) return mockPost(request);
  if (!isDbConfigured()) return err(503, "The game isn't connected to its database yet.");

  let body: { questionId?: unknown; answer?: unknown; deviceId?: unknown; seedKey?: unknown };
  try {
    body = await request.json();
  } catch {
    return err(400, "Bad request.");
  }
  const { questionId, answer, deviceId, seedKey } = body;
  if (typeof questionId !== "string" || typeof answer !== "string" || typeof deviceId !== "string") {
    return err(400, "Bad request.");
  }
  if (!UUID_RE.test(deviceId)) return err(400, "Bad device id.");

  const found = findQuestion(questionId);
  if (!found) return err(404, "Unknown question.");
  if (!validAnswers(found.question).includes(answer)) return err(400, "Unknown answer.");

  const isSeed =
    typeof seedKey === "string" && !!process.env.SEED_KEY && seedKey === process.env.SEED_KEY;

  if (!isSeed) {
    const phase = currentPhase();
    if (phase.phase !== "live" || phase.round !== found.round) {
      return err(403, "This round isn't open right now.");
    }
  }

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const ipHash = createHash("sha256")
    .update(`${ip}:${process.env.IP_HASH_SALT ?? "mainstream"}`)
    .digest("hex")
    .slice(0, 32);

  const supabase = db();

  if (!isSeed) {
    const since = new Date(Date.now() - 60_000).toISOString();
    const { count } = await supabase
      .from("votes")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if ((count ?? 0) >= MAX_VOTES_PER_IP_PER_MINUTE) {
      return err(429, "Whoa, slow down! Try again in a minute.");
    }
  }

  // One vote per device per question: a second vote is ignored.
  const { error: insertError } = await supabase
    .from("votes")
    .upsert(
      { question_id: questionId, device_id: deviceId, answer, ip_hash: ipHash, is_seed: isSeed },
      { onConflict: "question_id,device_id", ignoreDuplicates: true },
    );
  if (insertError) {
    console.error("vote insert failed", insertError);
    return err(500, "Couldn't save your answer. Try again.");
  }

  // If this device already voted, report its original answer.
  const { data: existing } = await supabase
    .from("votes")
    .select("answer")
    .eq("question_id", questionId)
    .eq("device_id", deviceId)
    .maybeSingle();

  const counts = (await getCounts([questionId]))[questionId] ?? {};
  return Response.json({ answer: existing?.answer ?? answer, counts });
}

/** Local dev without a database: fake but realistic counts. */
async function mockPost(request: Request) {
  const { questionId, answer } = (await request.json().catch(() => ({}))) as { questionId?: string; answer?: string };
  const found = typeof questionId === "string" ? findQuestion(questionId) : null;
  if (!found || typeof answer !== "string" || !validAnswers(found.question).includes(answer)) {
    return err(400, "Bad request.");
  }
  // same rule as production: only today's round takes votes
  const phase = currentPhase();
  if (phase.phase !== "live" || phase.round !== found.round) return err(403, "This round isn't open right now.");
  await new Promise((r) => setTimeout(r, 250));
  return Response.json({ answer, counts: mockVote(found.question.id, answer) });
}
