-- Mainstream database schema.
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once.

create table if not exists public.votes (
  id          bigint generated always as identity primary key,
  question_id text        not null,           -- e.g. "r1q3" (round 1, question 3)
  device_id   uuid        not null,           -- random ID stored in the player's browser
  answer      text        not null,
  ip_hash     text,                           -- hashed IP, only used for rate limiting
  is_seed     boolean     not null default false, -- true if cast through the private /seed link
  created_at  timestamptz not null default now(),
  unique (question_id, device_id)             -- one vote per device per question
);

create index if not exists votes_question_idx on public.votes (question_id);
create index if not exists votes_ip_recent_idx on public.votes (ip_hash, created_at);

-- Lock the table down. The app only talks to it from the server with the
-- service-role key, so the public (anon) key can't read or write anything.
alter table public.votes enable row level security;

-- Only the server's key may touch votes: it reads them (counts, rate limit) and adds new ones.
-- Granted explicitly, so this works even with "Grant API access to new tables automatically" off.
revoke all on table public.votes from anon, authenticated;
grant select, insert on table public.votes to service_role;

-- Vote counts per answer for a list of questions.
create or replace function public.question_counts(qids text[])
returns table (question_id text, answer text, n bigint)
language sql stable
as $$
  select v.question_id, v.answer, count(*)::bigint as n
  from public.votes v
  where v.question_id = any(qids)
  group by v.question_id, v.answer;
$$;

-- Number of distinct players who answered at least one of these questions.
-- Seed votes (cast before launch through /seed) aren't counted as "played today".
create or replace function public.player_count(qids text[])
returns bigint
language sql stable
as $$
  select count(distinct v.device_id)::bigint
  from public.votes v
  where v.question_id = any(qids) and not v.is_seed;
$$;

revoke all on function public.question_counts(text[]) from public, anon, authenticated;
revoke all on function public.player_count(text[])    from public, anon, authenticated;
grant execute on function public.question_counts(text[]) to service_role;
grant execute on function public.player_count(text[])    to service_role;
