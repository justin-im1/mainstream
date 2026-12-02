# Mainstream 🌊

A daily game where you try to give the most common answer. *Go with the flow.*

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
2. In **Project → Settings → Environment Variables**, add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SEED_KEY`, `IP_HASH_SALT`.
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

## Pages (≈13 page views per full play)
| URL | Screen |
|---|---|
| `/` | Home: river, round #, players today, Dive In |
| `/play/1`–`/play/5` | Questions |
| `/play/1/reveal`–`/play/5/reveal` | River reveal per question |
| `/results` | Score, title, your river |
| `/share` | Share card |
| `/yesterday` | Final numbers from the previous round |
| `/seed?key=…` | Private pre-launch voting for friends |

## Useful SQL (Supabase → SQL Editor)
```sql
-- players per round
select substring(question_id from 1 for 2) as round, count(distinct device_id)
from votes where not is_seed group by 1 order by 1;

-- answers for one question
select answer, count(*) from votes where question_id = 'r1q1' group by 1 order by 2 desc;
```

## Scoring
Each answer scores the % of players who gave the same answer, +10 if it's the #1 answer (max 550).
Titles: 🌊 300+ · 🏞️ 200+ · 💧 120+ · 🏝️ under 120 (tune in [`lib/scoring.ts`](lib/scoring.ts)).
