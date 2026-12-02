// ─────────────────────────────────────────────────────────────
//  MAINSTREAM QUESTIONS — edit freely, then push to redeploy.
//
//  The game isn't about guessing right. Players answer honestly about
//  their own life, then see how they compare to everyone else.
//
//  • 5 rounds × 5 questions. Round 1 = launch day, round 2 = the next day, etc.
//  • Keep every `id` the same once people have voted on it (votes are stored by id).
//    Changing option text AFTER voting starts will orphan old votes.
//  • kind "pick"   → 2–4 options
//    kind "binary" → exactly 2 options (this-or-that)
//    kind "slider" → whole numbers from min to max
//        format "time" → each step is 30 minutes: value 14 = 7:00 AM, 15 = 7:30 AM,
//        48 = 12:00 AM (midnight), 50 = 1:00 AM (next day)
//  • `who` powers the results headline: "You're in the 4% who <who>".
//    For pick/binary it's one phrase per option; for sliders a template with {x}.
//  • `compare` (sliders only) words the percentile line:
//    "You <more> 61% of people" / "You <less> 74% of people".
// ─────────────────────────────────────────────────────────────

type Base = { id: string; prompt: string; emoji: string };

export type ChoiceQuestion = Base & {
  kind: "pick" | "binary";
  options: string[];
  who?: Record<string, string>;
};

export type SliderQuestion = Base & {
  kind: "slider";
  min: number;
  max: number;
  format?: "number" | "time";
  unit?: string;
  minLabel?: string;
  maxLabel?: string;
  who?: string;
  compare?: { more: string; less: string };
};

export type Question = ChoiceQuestion | SliderQuestion;

export const ROUNDS: Question[][] = [
  // ── Round #1 · Wednesday ─────────────────────────────────
  [
    {
      id: "r1q1", emoji: "😴", kind: "slider", prompt: "How many hours did you sleep last night?",
      min: 0, max: 12, unit: "hrs", maxLabel: "12+ hrs",
      who: "slept {x} last night", compare: { more: "slept more than", less: "slept less than" },
    },
    {
      id: "r1q2", emoji: "⏰", kind: "slider", format: "time", prompt: "What time did you wake up today?",
      min: 8, max: 24, minLabel: "Before 4 AM", maxLabel: "Noon+",
      who: "woke up at {x}", compare: { more: "woke up later than", less: "woke up earlier than" },
    },
    {
      id: "r1q3", emoji: "🛏️", kind: "binary", prompt: "Did you make your bed today?",
      options: ["Yes", "No"],
      who: { Yes: "made their bed today", No: "left their bed a mess" },
    },
    {
      id: "r1q4", emoji: "🧦", kind: "binary", prompt: "Do you sleep with socks on?",
      options: ["Socks on", "Socks off"],
      who: { "Socks on": "sleep with socks on", "Socks off": "sleep with socks off" },
    },
    {
      id: "r1q5", emoji: "🍍", kind: "binary", prompt: "Pineapple on pizza?",
      options: ["Yes, love it", "Absolutely not"],
      who: { "Yes, love it": "love pineapple on pizza", "Absolutely not": "refuse pineapple on pizza" },
    },
  ],
  // ── Round #2 · Thursday ──────────────────────────────────
  [
    {
      id: "r2q1", emoji: "🌤️", kind: "slider", prompt: "Rate your day so far.",
      min: 1, max: 10,
      who: "rated their day a {x}/10", compare: { more: "rated your day higher than", less: "rated your day lower than" },
    },
    {
      id: "r2q2", emoji: "💬", kind: "pick", prompt: "How many unread texts do you have right now?",
      options: ["Zero", "1–5", "6–50", "50+"],
      who: { Zero: "have zero unread texts", "1–5": "have 1–5 unread texts", "6–50": "have 6–50 unread texts", "50+": "have 50+ unread texts" },
    },
    {
      id: "r2q3", emoji: "🚿", kind: "binary", prompt: "When do you shower?",
      options: ["Morning", "Night"],
      who: { Morning: "shower in the morning", Night: "shower at night" },
    },
    {
      id: "r2q4", emoji: "🧻", kind: "binary", prompt: "Toilet paper: over or under?",
      options: ["Over", "Under"],
      who: { Over: "hang toilet paper over", Under: "hang toilet paper under" },
    },
    {
      id: "r2q5", emoji: "🦆", kind: "binary", prompt: "Fight 1 horse-sized duck or 100 duck-sized horses?",
      options: ["1 horse-sized duck", "100 duck-sized horses"],
      who: { "1 horse-sized duck": "would fight the giant duck", "100 duck-sized horses": "would fight 100 tiny horses" },
    },
  ],
  // ── Round #3 · Friday ────────────────────────────────────
  [
    {
      id: "r3q1", emoji: "🔔", kind: "slider", prompt: "How many alarms did you set this morning?",
      min: 0, max: 8, maxLabel: "8+",
      who: "set {x} alarms this morning", compare: { more: "set more alarms than", less: "set fewer alarms than" },
    },
    {
      id: "r3q2", emoji: "☕", kind: "pick", prompt: "What was the first thing you drank today?",
      options: ["Water", "Coffee", "Tea", "Something else"],
      who: { Water: "started the day with water", Coffee: "started the day with coffee", Tea: "started the day with tea", "Something else": "started the day with something else" },
    },
    {
      id: "r3q3", emoji: "🥣", kind: "binary", prompt: "Cereal first or milk first?",
      options: ["Cereal first", "Milk first"],
      who: { "Cereal first": "pour cereal first", "Milk first": "pour milk first" },
    },
    {
      id: "r3q4", emoji: "📸", kind: "pick", prompt: "How many photos are in your camera roll?",
      options: ["Under 1,000", "1k–10k", "10k–30k", "30k+"],
      who: { "Under 1,000": "have under 1,000 photos", "1k–10k": "have 1k–10k photos", "10k–30k": "have 10k–30k photos", "30k+": "have 30k+ photos" },
    },
    {
      id: "r3q5", emoji: "🍕", kind: "pick", prompt: "Your go-to pizza topping?",
      options: ["Pepperoni", "Plain cheese", "Veggies", "Something weird"],
      who: { Pepperoni: "go for pepperoni", "Plain cheese": "keep it plain cheese", Veggies: "go for veggies", "Something weird": "pick something weird" },
    },
  ],
  // ── Round #4 · Saturday ──────────────────────────────────
  [
    {
      id: "r4q1", emoji: "🌙", kind: "slider", format: "time", prompt: "What time did you go to bed last night?",
      min: 42, max: 54, minLabel: "9 PM or earlier", maxLabel: "3 AM+",
      who: "went to bed at {x}", compare: { more: "stayed up later than", less: "went to bed earlier than" },
    },
    {
      id: "r4q2", emoji: "📱", kind: "slider", prompt: "Hours on your phone yesterday? (Check screen time!)",
      min: 0, max: 12, unit: "hrs", maxLabel: "12+ hrs",
      who: "spent {x} on their phone", compare: { more: "were on your phone more than", less: "were on your phone less than" },
    },
    {
      id: "r4q3", emoji: "🥦", kind: "binary", prompt: "Have you eaten a vegetable today?",
      options: ["Yes", "Not yet"],
      who: { Yes: "already ate a vegetable today", "Not yet": "haven't eaten a vegetable yet" },
    },
    {
      id: "r4q4", emoji: "😂", kind: "pick", prompt: "How do you laugh over text?",
      options: ["lol", "haha", "😂", "LMAO"],
      who: { lol: "laugh with “lol”", haha: "laugh with “haha”", "😂": "laugh with 😂", LMAO: "laugh in all caps" },
    },
    {
      id: "r4q5", emoji: "🌶️", kind: "slider", prompt: "How much spice can you handle?",
      min: 1, max: 10,
      who: "rate their spice tolerance {x}/10", compare: { more: "handle more spice than", less: "handle less spice than" },
    },
  ],
  // ── Round #5 · Sunday (final round) ──────────────────────
  [
    {
      id: "r5q1", emoji: "📆", kind: "slider", prompt: "Rate your week.",
      min: 1, max: 10,
      who: "rated their week a {x}/10", compare: { more: "rated your week higher than", less: "rated your week lower than" },
    },
    {
      id: "r5q2", emoji: "👟", kind: "pick", prompt: "How many steps did you take yesterday?",
      options: ["Under 3k", "3k–7k", "7k–12k", "12k+"],
      who: { "Under 3k": "walked under 3k steps", "3k–7k": "walked 3k–7k steps", "7k–12k": "walked 7k–12k steps", "12k+": "walked 12k+ steps" },
    },
    {
      id: "r5q3", emoji: "📲", kind: "binary", prompt: "Do you reply to texts right away?",
      options: ["Right away", "Whenever I feel like it"],
      who: { "Right away": "reply to texts right away", "Whenever I feel like it": "reply whenever they feel like it" },
    },
    {
      id: "r5q4", emoji: "🥄", kind: "binary", prompt: "Is cereal a soup?",
      options: ["Yes", "No"],
      who: { Yes: "think cereal is a soup", No: "think cereal is NOT a soup" },
    },
    {
      id: "r5q5", emoji: "🔢", kind: "pick", prompt: "Pick a number.",
      options: ["3", "7", "13", "42"],
      who: { "3": "picked 3", "7": "picked 7", "13": "picked 13", "42": "picked 42" },
    },
  ],
];

export const QUESTIONS_PER_ROUND = 5;
export const TOTAL_ROUNDS = ROUNDS.length;

export function getRound(n: number): Question[] | null {
  return ROUNDS[n - 1] ?? null;
}

export function findQuestion(id: string): { round: number; index: number; question: Question } | null {
  for (let r = 0; r < ROUNDS.length; r++) {
    const i = ROUNDS[r].findIndex((q) => q.id === id);
    if (i !== -1) return { round: r + 1, index: i, question: ROUNDS[r][i] };
  }
  return null;
}

/** All valid answer strings for a question. Slider answers are stored as "7", "15", etc. */
export function validAnswers(q: Question): string[] {
  if (q.kind === "slider") {
    const out: string[] = [];
    for (let v = q.min; v <= q.max; v++) out.push(String(v));
    return out;
  }
  return q.options;
}

/** Half-hour index → { time: "7:30", ampm: "AM" } */
export function formatTime(v: number): { time: string; ampm: string } {
  const mins = (v * 30) % (24 * 60);
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { time: `${h12}:${String(m).padStart(2, "0")}`, ampm: h24 < 12 ? "AM" : "PM" };
}

/** Display label for an answer (slider units, times, min/max labels). */
export function answerLabel(q: Question, answer: string): string {
  if (q.kind !== "slider") return answer;
  const n = Number(answer);
  if (n === q.max && q.maxLabel) return q.maxLabel;
  if (n === q.min && q.minLabel) return q.minLabel;
  if (q.format === "time") {
    const t = formatTime(n);
    return `${t.time} ${t.ampm}`;
  }
  return q.unit ? `${answer} ${q.unit}` : answer;
}

/** Short tick label for charts ("7a", "12p", "6"). */
export function axisLabel(q: Question, answer: string): string {
  if (q.kind !== "slider") return answer;
  const n = Number(answer);
  if (q.format === "time") {
    if (n % 2 !== 0) return "";
    const t = formatTime(n);
    return `${t.time.split(":")[0]}${t.ampm === "AM" ? "a" : "p"}`;
  }
  return answer;
}

/** "sleep with socks on" / "slept 6 hrs last night" */
export function whoPhrase(q: Question, answer: string): string {
  if (q.kind === "slider") {
    const label = answerLabel(q, answer);
    return q.who ? q.who.replace("{x}", label) : `said ${label}`;
  }
  return q.who?.[answer] ?? `said “${answer}”`;
}
