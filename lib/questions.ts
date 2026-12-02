// ─────────────────────────────────────────────────────────────
//  MAINSTREAM QUESTIONS — edit freely, then push to redeploy.
//
//  The game isn’t about guessing right. Players answer honestly about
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
//  • `who` powers the results headline: "You’re in the 4% who <who>".
//    For pick/binary it’s one phrase per option; for sliders a template with {x}.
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
  // ── Day 1 · Wednesday (launch: the strongest, most relatable hooks) ──
  [
    {
      id: "r1q1", emoji: "⏱️", kind: "slider", prompt: "How many minutes late still counts as “on time”?",
      min: 0, max: 30, unit: "min", maxLabel: "30+ min",
      who: "think {x} late is still on time",
      compare: { more: "are more relaxed about lateness than", less: "are stricter about lateness than" },
    },
    {
      id: "r1q2", emoji: "🏃", kind: "binary", prompt: "Ever texted “on my way” before you left?",
      options: ["Guilty", "Never"],
      who: { Guilty: "text “on my way” before leaving", Never: "only say “on my way” when it’s true" },
    },
    {
      id: "r1q3", emoji: "🎙️", kind: "pick", prompt: "A friend sends a 3-minute voice note. You…",
      options: ["Play it at 2x", "Play it normally", "Save it for later", "Never listen"],
      who: {
        "Play it at 2x": "play voice notes at 2x",
        "Play it normally": "listen to voice notes at normal speed",
        "Save it for later": "save voice notes for later",
        "Never listen": "never actually listen to voice notes",
      },
    },
    {
      id: "r1q4", emoji: "👟", kind: "binary", prompt: "Shoes on inside the house?",
      options: ["Shoes on, it’s fine", "Shoes off at the door"],
      who: { "Shoes on, it’s fine": "wear shoes inside the house", "Shoes off at the door": "make everyone take their shoes off" },
    },
    {
      id: "r1q5", emoji: "🚫", kind: "pick", prompt: "How many people have you blocked?",
      options: ["Zero", "1–5", "6–20", "20+"],
      who: { Zero: "have never blocked anyone", "1–5": "have blocked 1–5 people", "6–20": "have blocked 6–20 people", "20+": "have blocked 20+ people" },
    },
  ],
  // ── Day 2 · Thursday ─────────────────────────────────────
  [
    {
      id: "r2q1", emoji: "🔴", kind: "slider", prompt: "How many apps have a red notification badge right now?",
      min: 0, max: 12, unit: "apps", maxLabel: "12+ apps",
      who: "have {x} with red badges right now",
      compare: { more: "have more red badges than", less: "have fewer red badges than" },
    },
    {
      id: "r2q2", emoji: "📅", kind: "binary", prompt: "A friend cancels plans last minute. Honestly, you feel…",
      options: ["Annoyed", "Relieved"],
      who: { Annoyed: "get annoyed when plans get canceled", Relieved: "feel relieved when plans get canceled" },
    },
    {
      id: "r2q3", emoji: "🍪", kind: "pick", prompt: "Food hits the floor. What happens?",
      options: ["5-second rule", "Depends who saw", "Straight to the trash"],
      who: {
        "5-second rule": "follow the 5-second rule",
        "Depends who saw": "eat floor food if nobody saw",
        "Straight to the trash": "trash floor food instantly",
      },
    },
    {
      id: "r2q4", emoji: "🚿", kind: "binary", prompt: "Do you win fake arguments in the shower?",
      options: ["Undefeated", "No, I’m normal"],
      who: { Undefeated: "win fake arguments in the shower", "No, I’m normal": "don’t argue with imaginary people" },
    },
    {
      id: "r2q5", emoji: "💬", kind: "pick", prompt: "Your role in the group chat?",
      options: ["The planner", "The meme sender", "The silent reader", "Replies 6 hrs later"],
      who: {
        "The planner": "are the planner in the group chat",
        "The meme sender": "keep the group chat stocked with memes",
        "The silent reader": "read the group chat and never talk",
        "Replies 6 hrs later": "reply to the group chat 6 hours later",
      },
    },
  ],
  // ── Day 3 · Friday ───────────────────────────────────────
  [
    {
      id: "r3q1", emoji: "📱", kind: "slider", prompt: "How old were you when you got your first phone?",
      min: 6, max: 18, unit: "yrs old", minLabel: "6 or younger", maxLabel: "18+",
      who: "got their first phone at {x}",
      compare: { more: "got your first phone later than", less: "got your first phone younger than" },
    },
    {
      id: "r3q2", emoji: "✈️", kind: "binary", prompt: "Is it OK to recline your seat on a plane?",
      options: ["Yes, I recline", "Never, it’s rude"],
      who: { "Yes, I recline": "recline their plane seat without guilt", "Never, it’s rude": "think reclining your seat is a crime" },
    },
    {
      id: "r3q3", emoji: "🧹", kind: "pick", prompt: "When do you actually clean your room?",
      options: ["Regularly", "Only before guests", "Not even then"],
      who: { Regularly: "clean their room regularly", "Only before guests": "only clean when guests are coming", "Not even then": "don’t clean even for guests" },
    },
    {
      id: "r3q4", emoji: "👋", kind: "binary", prompt: "Leaving a party, you…",
      options: ["Say bye to everyone", "Just vanish"],
      who: { "Say bye to everyone": "say bye to everyone before leaving", "Just vanish": "vanish from parties without saying bye" },
    },
    {
      id: "r3q5", emoji: "🍕", kind: "pick", prompt: "There’s one slice of pizza left. You…",
      options: ["Just take it", "Ask if anyone wants it", "Leave it forever"],
      who: { "Just take it": "just take the last slice", "Ask if anyone wants it": "ask before taking the last slice", "Leave it forever": "leave the last slice there forever" },
    },
  ],
  // ── Day 4 · Saturday ─────────────────────────────────────
  [
    {
      id: "r4q1", emoji: "🔋", kind: "slider", prompt: "How many hours of hanging out before your social battery dies?",
      min: 1, max: 12, unit: "hrs", minLabel: "1 hr", maxLabel: "12+ hrs",
      who: "have a social battery that lasts {x}",
      compare: { more: "can hang out longer than", less: "run out of social battery sooner than" },
    },
    {
      id: "r4q2", emoji: "🍦", kind: "binary", prompt: "Mint chocolate chip ice cream is…",
      options: ["Elite", "Toothpaste"],
      who: { Elite: "think mint chip is elite", Toothpaste: "think mint chip tastes like toothpaste" },
    },
    {
      id: "r4q3", emoji: "🪥", kind: "pick", prompt: "How long do you actually brush your teeth?",
      options: ["The full 2 minutes", "About 1 minute", "20 seconds, tops"],
      who: { "The full 2 minutes": "brush for the full 2 minutes", "About 1 minute": "brush for about a minute", "20 seconds, tops": "brush for 20 seconds, tops" },
    },
    {
      id: "r4q4", emoji: "✍️", kind: "binary", prompt: "Your texting style?",
      options: ["One long message", "Lots of tiny texts"],
      who: { "One long message": "send one long text", "Lots of tiny texts": "send 7 tiny texts instead of 1" },
    },
    {
      id: "r4q5", emoji: "🔍", kind: "pick", prompt: "Deepest you’ve scrolled on someone’s profile?",
      options: ["Just the top", "A few months back", "Years deep", "Liked an old post 💀"],
      who: {
        "Just the top": "only look at the top of a profile",
        "A few months back": "scroll a few months deep on profiles",
        "Years deep": "scroll years deep on people’s profiles",
        "Liked an old post 💀": "have accidentally liked an old post while scrolling",
      },
    },
  ],
  // ── Day 5 · Sunday (final day: end on the classic debate) ─
  [
    {
      id: "r5q1", emoji: "📸", kind: "slider", prompt: "How many screenshots have you taken today?",
      min: 0, max: 12, maxLabel: "12+",
      who: "took {x} screenshots today",
      compare: { more: "screenshot more than", less: "screenshot less than" },
    },
    {
      id: "r5q2", emoji: "🙃", kind: "binary", prompt: "Is replying “k” rude?",
      options: ["Yes, it’s hostile", "No, it means okay"],
      who: { "Yes, it’s hostile": "think replying “k” is hostile", "No, it means okay": "think “k” is a perfectly normal reply" },
    },
    {
      id: "r5q3", emoji: "🪑", kind: "binary", prompt: "Is there a clothes pile on a chair in your room?",
      options: ["The Chair exists", "No chair pile"],
      who: { "The Chair exists": "have a clothes chair", "No chair pile": "have no clothes chair" },
    },
    {
      id: "r5q4", emoji: "📞", kind: "pick", prompt: "A friend calls without texting first. You…",
      options: ["Pick up", "Let it ring, then text", "Assume something’s wrong"],
      who: {
        "Pick up": "pick up when a friend calls out of nowhere",
        "Let it ring, then text": "let calls ring out and then text “what’s up?”",
        "Assume something’s wrong": "assume something’s wrong when a friend calls",
      },
    },
    {
      id: "r5q5", emoji: "💧", kind: "binary", prompt: "Is water wet?",
      options: ["Yes, obviously", "No, it makes things wet"],
      who: { "Yes, obviously": "think water is wet", "No, it makes things wet": "will die on the hill that water isn’t wet" },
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
