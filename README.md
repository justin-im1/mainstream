# Mainstream

A daily game: answer 5 quick questions about your life, then watch the screen split into bands sized by how everyone answered. Blue is you. *Are you mainstream?*

A golf-themed version ("On Par") is saved on the `golf-on-par` branch.

The name lives in [`lib/brand.ts`](lib/brand.ts), so changing it is a one-line edit.

Next.js + TypeScript, Supabase for votes, deployed on Vercel.

## Setup (about 20 minutes)

### 1. Supabase: create the database
1. In Supabase, create a new project (any name; pick a region close to your players).
2. Open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY` (the *secret* one, not anon/publishable)

### 2. Local env file
```bash
cp .env.example .env.local
```
Fill in the two Supabase values, and set `SEED_KEY` and `IP_HASH_SALT` to random strings. You can generate one with:
```bash
openssl rand -hex 16
```

### 3. Try it locally
```bash
npm run dev
```
**No database yet?** That's fine: with no `SUPABASE_*` variables set, `npm run dev` uses made-up but realistic vote counts, so you can play every screen. This test mode never runs in production.

Open http://localhost:3000. Before launch day, the home page shows "Round #1 drops soon". To play today's questions locally, run:
```bash
NEXT_PUBLIC_LAUNCH_DATE=$(date +%F) npm run dev
```
(Votes you cast locally go into the real database, so delete test rows afterwards: `delete from votes;` in the SQL Editor.)

### 4. Deploy to Vercel
1. Push this folder to a new GitHub repo, then in Vercel use **Add New → Project** and import it.
   Or, without GitHub, run `npx vercel` in this folder.
2. In **Project → Settings → Environment Variables**, add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SEED_KEY`, `IP_HASH_SALT`,
   and **`NEXT_PUBLIC_LAUNCH_DATE`** set to the day Day 1 goes live (e.g. `2026-12-04`; the default is `2026-12-02`).
   If you use a custom domain, also set `NEXT_PUBLIC_SITE_URL` (e.g. `https://mainstream.game`) so link previews point at it.
3. Redeploy after adding the variables.
4. In **Project → Analytics**, click **Enable** (Web Analytics). This counts page views, including moving between screens.

### 5. Seed with friends (the night before launch)
Send 15–20 friends: `https://YOUR-SITE.vercel.app/seed?key=YOUR_SEED_KEY`

They answer all 25 questions, so every round starts with real numbers. Seed votes count toward the percentages but not toward "people played today".

## Editing questions
All questions are in [`lib/questions.ts`](lib/questions.ts). Edit, push, and Vercel redeploys automatically.
**Don't change a question after people have voted on it**, since votes are stored by question id.

## Schedule
- Round #1 goes live at midnight **US Eastern** on **2026-12-02**, then one round per day for 5 days.
- To change this, set `NEXT_PUBLIC_LAUNCH_DATE` / `NEXT_PUBLIC_TIMEZONE` in Vercel (see [`lib/schedule.ts`](lib/schedule.ts)).

## Pages
| URL | Screen |
|---|---|
| `/` | Home: headline, players today, Play |
| `/play` | Today's five on one page: each question reveals in place, then Next |
| `/results` | Your role, rarest answer, all your answers; one-tap share |
| `/yesterday` | What most people said in the previous round, and your final role |
| `/seed?key=…` | Private pre-launch voting for friends |

## Useful SQL (Supabase → SQL Editor)
```sql
-- players per round
select substring(question_id from 1 for 2) as round, count(distinct device_id)
from votes where not is_seed group by 1 order by 1;

-- answers for one question
select answer, count(*) from votes where question_id = 'r1q1' group by 1 order by 2 desc;
```

## How results work
There are no points and no right answers.
- Each reveal turns the screen into the chart: one full-width band per answer, as tall as its share of people. Yours floods cobalt blue.
- Slider questions also say where you fall ("You slept less than 74% of people").
- Results and the share card show your **stripes**: one row per question, split by how everyone answered, with your slice in blue. The copied text turns them into emoji rows (🟧 = share of people who answered like you).
- Your role for the round depends on how many answers were the most common one:
  5 → Mainstream Icon · 4 → Background Extra · 3 → Side Character · 2 → Plot Twist · 1 → Main Character · 0 → Final Boss.
  Edit names and lines in [`lib/scoring.ts`](lib/scoring.ts).
- The results screen also shows your **rarest answer** ("You're in the 4% who sleep with socks on"). Phrasing comes from each question's `who` field in [`lib/questions.ts`](lib/questions.ts).
