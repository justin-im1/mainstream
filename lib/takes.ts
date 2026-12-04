// ─────────────────────────────────────────────────────────────
//  THE REVEAL LINES — the voice of the game. Edit freely.
//
//  Choice questions: one line per answer, shown big after you answer.
//    {pct} becomes the share of people who answered the same as you.
//  Sliders: one line for each way you can compare to the crowd:
//    more = you said more than most · less = you said less · same = most common answer.
// ─────────────────────────────────────────────────────────────

export type SliderTakes = { more: string; less: string; same: string };

export const CHOICE_TAKES: Record<string, Record<string, string>> = {
  // Day 1
  r1q2: {
    Guilty: "{pct}% of people are also “5 minutes away” from their own bed.",
    Never: "{pct}% of people only send “on my way” from the actual way.",
  },
  r1q3: {
    "Play it at 2x": "{pct}% of people love their friends at exactly double speed.",
    "Play it normally": "{pct}% of people give voice notes the full director’s cut.",
    "Save it for later": "“Later” is a lie {pct}% of people tell themselves.",
    "Never listen": "{pct}% of people have a graveyard of unheard voice notes.",
  },
  r1q4: {
    "Shoes on, it’s fine": "{pct}% of people’s shoes have seen every room in the house.",
    "Shoes off at the door": "{pct}% of people own a shoe rack and a strong opinion.",
  },
  r1q5: {
    Zero: "{pct}% of people are living the inbox-zero dream.",
    "1–99": "{pct}% of people keep their inbox on a short leash.",
    "100–999": "{pct}% of people have made peace with the red number.",
    "1,000+": "{pct}% of people run their inbox like a museum.",
  },
  // Day 2
  r2q2: {
    Annoyed: "{pct}% of people already had the outfit picked out.",
    Relieved: "{pct}% of people were secretly praying for that text.",
  },
  r2q3: {
    "5-second rule": "{pct}% of people treat the 5-second rule like actual science.",
    "Depends who saw": "{pct}% of people agree: it’s only dirty if someone saw.",
    "Straight to the trash": "{pct}% of people let gravity win.",
  },
  r2q4: {
    Undefeated: "{pct}% of people are undefeated against imaginary opponents.",
    Never: "{pct}% of people just… shower. Peacefully.",
  },
  r2q5: {
    "The planner": "{pct}% of people are the reason anything ever happens.",
    "The meme sender": "{pct}% of people communicate mostly in reaction images.",
    "The silent reader": "{pct}% of people see everything and say nothing.",
    "Replies 6 hrs later": "{pct}% of people reply to the plans after the plans happened.",
  },
  // Day 3
  r3q2: {
    "Yes, I recline": "{pct}% of people paid for that seat and plan to use all of it.",
    "Never, it’s rude": "{pct}% of people sit bolt upright for six hours on principle.",
  },
  r3q3: {
    Regularly: "{pct}% of people clean without being forced. Respect.",
    "Only before guests": "{pct}% of people only clean for an audience.",
    "Not even then": "{pct}% of people let guests meet the real them.",
  },
  r3q4: {
    "Say bye to everyone": "{pct}% of people turn leaving into a 40-minute farewell tour.",
    "Just vanish": "{pct}% of people skip the closing ceremony.",
  },
  r3q5: {
    "Just take it": "{pct}% of people believe the last slice belongs to the brave.",
    "Ask if anyone wants it": "{pct}% of people ask, quietly hoping everyone says no.",
    "Leave it forever": "{pct}% of people leave the last slice as a monument to good manners.",
  },
  // Day 4
  r4q2: {
    Elite: "{pct}% of people think mint chip is peak ice cream.",
    Toothpaste: "{pct}% of people can taste the dental hygiene.",
  },
  r4q3: {
    "The full 2 minutes": "{pct}% of people brush the full 2 minutes. Dentists love you.",
    "About 1 minute": "{pct}% of people brush exactly half as long as they’re told.",
    "20 seconds, tops": "{pct}% of people brush like they’re late for something.",
  },
  r4q4: {
    "One long message": "{pct}% of people send texts with paragraphs and a thesis.",
    "Lots of tiny texts": "{pct}% of people send seven texts where one would do.",
  },
  r4q5: {
    "Just one": "{pct}% of people trust themselves with a single alarm.",
    "2–3": "{pct}% of people like a backup for the backup.",
    "4 or more": "{pct}% of people start every morning with a snooze negotiation.",
    "No alarm": "{pct}% of people just wake up on their own. Somehow.",
  },
  // Day 5
  r5q2: {
    "Yes, it’s hostile": "{pct}% of people see “k” and replay the whole conversation.",
    "No, it means okay": "{pct}% of people see “k” and feel absolutely nothing.",
  },
  r5q3: {
    "The Chair exists": "{pct}% of people own a chair nobody has sat on in years.",
    "No chair pile": "{pct}% of people put clothes in an actual closet. Impressive.",
  },
  r5q4: {
    "Pick up": "{pct}% of people answer the phone like it’s 2005.",
    "Let it ring, then text": "{pct}% of people screen calls like a celebrity.",
    "Assume something’s wrong": "{pct}% of people assume a phone call means bad news.",
  },
  r5q5: {
    "Yes, obviously": "{pct}% of people say water is wet. Case closed?",
    "No, it makes things wet": "{pct}% of people have a whole speech ready for this one.",
  },
};

export const SLIDER_TAKES: Record<string, SliderTakes> = {
  r1q1: {
    more: "Your friends have learned to lie to you about start times.",
    less: "You’ve been early to everything since birth.",
    same: "Perfectly calibrated. Annoyingly reasonable.",
  },
  r2q1: {
    more: "Your home screen is a to-do list in disguise.",
    less: "Notifications fear you.",
    same: "A perfectly normal amount of ignoring things.",
  },
  r3q1: {
    more: "You remember life before group chats.",
    less: "You were group-chatting before you could ride a bike.",
    same: "Right on schedule with everyone else.",
  },
  r4q1: {
    more: "You could keep hanging out through a power outage.",
    less: "You need a nap after one brunch.",
    same: "Standard-issue social battery.",
  },
  r5q1: {
    more: "Your camera roll is mostly receipts.",
    less: "You live in the moment, apparently.",
    same: "A normal amount of evidence.",
  },
};
