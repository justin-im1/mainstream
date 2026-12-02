// ─────────────────────────────────────────────────────────────
//  MAINSTREAM QUESTIONS — edit freely, then push to redeploy.
//
//  • 5 rounds × 5 questions. Round 1 = launch day, round 2 = the next day, etc.
//  • Keep every `id` the same once people have voted on it (votes are stored by id).
//    Changing a prompt or option text AFTER voting starts will orphan old votes.
//  • kind "pick"   → 2–4 options
//    kind "binary" → exactly 2 options (this-or-that)
//    kind "slider" → whole numbers from min to max
// ─────────────────────────────────────────────────────────────

export type Question =
  | {
      id: string;
      prompt: string;
      /** Big sticker shown next to the question */
      emoji: string;
      kind: "pick" | "binary";
      options: string[];
    }
  | {
      id: string;
      prompt: string;
      emoji: string;
      kind: "slider";
      min: number;
      max: number;
      /** Shown after the number, e.g. "hrs" */
      unit?: string;
      /** Optional label for the max value, e.g. "12+" */
      maxLabel?: string;
    };

export const ROUNDS: Question[][] = [
  // ── Round #1 · Wednesday ─────────────────────────────────
  [
    { id: "r1q1", emoji: "🍕", kind: "pick", prompt: "Best pizza topping?", options: ["Pepperoni", "Cheese", "Pineapple", "Mushroom"] },
    { id: "r1q2", emoji: "🚿", kind: "binary", prompt: "Shower: morning or night?", options: ["Morning", "Night"] },
    { id: "r1q3", emoji: "😴", kind: "slider", prompt: "Hours of sleep last night?", min: 0, max: 12, unit: "hrs", maxLabel: "12+" },
    { id: "r1q4", emoji: "🦆", kind: "binary", prompt: "Would you rather fight 1 horse-sized duck or 100 duck-sized horses?", options: ["1 horse-sized duck", "100 duck-sized horses"] },
    { id: "r1q5", emoji: "🧦", kind: "binary", prompt: "Do you sleep with socks on?", options: ["Socks on", "Socks off"] },
  ],
  // ── Round #2 · Thursday ──────────────────────────────────
  [
    { id: "r2q1", emoji: "🎉", kind: "pick", prompt: "Best day of the week?", options: ["Friday", "Saturday", "Sunday", "Wednesday"] },
    { id: "r2q2", emoji: "🧻", kind: "binary", prompt: "Toilet paper: over or under?", options: ["Over", "Under"] },
    { id: "r2q3", emoji: "🌤️", kind: "slider", prompt: "Rate your day so far", min: 1, max: 10 },
    { id: "r2q4", emoji: "🌭", kind: "pick", prompt: "Is a hot dog a sandwich?", options: ["Yes", "No", "It's a taco", "I don't care"] },
    { id: "r2q5", emoji: "⏰", kind: "pick", prompt: "First thing you do when you wake up?", options: ["Check my phone", "Hit snooze", "Bathroom", "Drink water"] },
  ],
  // ── Round #3 · Friday ────────────────────────────────────
  [
    { id: "r3q1", emoji: "🍟", kind: "pick", prompt: "Best fast food fries?", options: ["McDonald's", "Chick-fil-A", "Five Guys", "Wendy's"] },
    { id: "r3q2", emoji: "🥣", kind: "binary", prompt: "Cereal or milk first?", options: ["Cereal first", "Milk first"] },
    { id: "r3q3", emoji: "🔔", kind: "slider", prompt: "How many alarms do you set to wake up?", min: 0, max: 10, maxLabel: "10+" },
    { id: "r3q4", emoji: "🏃", kind: "binary", prompt: "Would you rather always be 10 minutes late or 20 minutes early?", options: ["10 min late", "20 min early"] },
    { id: "r3q5", emoji: "🐶", kind: "pick", prompt: "Best pet?", options: ["Dog", "Cat", "Fish", "No pets"] },
  ],
  // ── Round #4 · Saturday ──────────────────────────────────
  [
    { id: "r4q1", emoji: "🧽", kind: "pick", prompt: "Worst chore?", options: ["Dishes", "Laundry", "Vacuuming", "Taking out the trash"] },
    { id: "r4q2", emoji: "💬", kind: "binary", prompt: "Which one do you text?", options: ["lol", "haha"] },
    { id: "r4q3", emoji: "🌶️", kind: "slider", prompt: "How much spice can you handle?", min: 1, max: 10 },
    { id: "r4q4", emoji: "🥄", kind: "binary", prompt: "Is cereal a soup?", options: ["Yes", "No"] },
    { id: "r4q5", emoji: "🍂", kind: "pick", prompt: "Best season?", options: ["Summer", "Fall", "Winter", "Spring"] },
  ],
  // ── Round #5 · Sunday (final round) ──────────────────────
  [
    { id: "r5q1", emoji: "🥔", kind: "pick", prompt: "Best form of potato?", options: ["Fries", "Mashed", "Baked", "Chips"] },
    { id: "r5q2", emoji: "🦸", kind: "binary", prompt: "Would you rather fly or be invisible?", options: ["Fly", "Be invisible"] },
    { id: "r5q3", emoji: "📱", kind: "slider", prompt: "Hours on your phone per day?", min: 0, max: 12, unit: "hrs", maxLabel: "12+" },
    { id: "r5q4", emoji: "💦", kind: "binary", prompt: "Is water wet?", options: ["Yes", "No"] },
    { id: "r5q5", emoji: "🔢", kind: "pick", prompt: "Pick a number.", options: ["3", "7", "13", "42"] },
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

/** All valid answer strings for a question. Slider answers are stored as "7", "12", etc. */
export function validAnswers(q: Question): string[] {
  if (q.kind === "slider") {
    const out: string[] = [];
    for (let v = q.min; v <= q.max; v++) out.push(String(v));
    return out;
  }
  return q.options;
}

/** Display label for an answer (adds slider units and max labels). */
export function answerLabel(q: Question, answer: string): string {
  if (q.kind !== "slider") return answer;
  const n = Number(answer);
  const base = n === q.max && q.maxLabel ? q.maxLabel : answer;
  return q.unit ? `${base} ${q.unit}` : base;
}
