-- Xela Spanish Adaptive App v2 Supabase schema
-- Run this in Supabase SQL Editor after creating your project.

create extension if not exists "uuid-ossp";

create table if not exists public.practice_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  week int,
  day int,
  theme text,
  focus text,
  answer text,
  self_rating int check (self_rating between 1 and 4),
  completed boolean default false,
  ai_review_id uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists public.ai_reviews (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  theme text,
  focus text,
  original_text text,
  corrected_text text,
  natural_rewrite text,
  explanation text,
  error_tags text[] default '{}',
  vocab_to_review text[] default '{}',
  strengths text[] default '{}',
  next_practice_recommendation text,
  created_at timestamptz default now()
);

create table if not exists public.error_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date,
  skill text not null,
  original_text text,
  correction text,
  note text,
  resolved boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.skill_mastery (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill text not null,
  score numeric not null default 1.5 check (score >= 0 and score <= 4),
  evidence text,
  updated_at timestamptz default now(),
  unique(user_id, skill)
);

create table if not exists public.vocab_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  term text not null,
  definition text,
  example text,
  source text default 'manual',
  strength int default 1 check (strength between 1 and 5),
  next_review_date date default current_date,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, term)
);

create table if not exists public.adaptive_daily_plans (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  plan jsonb not null,
  generated_from_date date,
  created_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_reminder_time text default '19:00',
  email_reminders boolean default false,
  goal text default 'Become conversationally fluent and return to Guatemala with confidence.',
  updated_at timestamptz default now()
);

alter table public.practice_sessions enable row level security;
alter table public.ai_reviews enable row level security;
alter table public.error_log enable row level security;
alter table public.skill_mastery enable row level security;
alter table public.vocab_items enable row level security;
alter table public.adaptive_daily_plans enable row level security;
alter table public.user_settings enable row level security;

create policy "own practice sessions" on public.practice_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own ai reviews" on public.ai_reviews for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own error log" on public.error_log for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own skill mastery" on public.skill_mastery for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own vocab" on public.vocab_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own adaptive plans" on public.adaptive_daily_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own settings" on public.user_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Optional starter mastery insert. Run after first login by replacing USER_ID_HERE.
-- insert into public.skill_mastery (user_id, skill, score, evidence) values
-- ('USER_ID_HERE', 'double_pronouns', 1.2, 'Assessment showed double-pronoun order needs practice.'),
-- ('USER_ID_HERE', 'conditional', 1.5, 'Assessment showed Si tuviera + conditional needs practice.'),
-- ('USER_ID_HERE', 'perfect_tenses', 1.5, 'Past perfect needs practice.'),
-- ('USER_ID_HERE', 'present_subjunctive', 2.3, 'Trigger recognition is strong; production needs automaticity.');


-- Coach Mode v3 additions
create table if not exists public.coach_checkins (id uuid primary key default uuid_generate_v4(), user_id uuid not null references auth.users(id) on delete cascade, date date not null, energy int check (energy between 1 and 5), confidence int check (confidence between 1 and 5), minutes_available int default 30, goal_for_today text, created_at timestamptz default now(), unique(user_id,date));
create table if not exists public.custom_drills (id uuid primary key default uuid_generate_v4(), user_id uuid not null references auth.users(id) on delete cascade, date date not null, skill text, prompt text not null, answer_key text, explanation text, completed boolean default false, created_at timestamptz default now());
create table if not exists public.weekly_reviews (id uuid primary key default uuid_generate_v4(), user_id uuid not null references auth.users(id) on delete cascade, week_start date not null, week_end date not null, summary text, strengths text[] default '{}', repeated_mistakes text[] default '{}', priority_skills text[] default '{}', next_week_plan jsonb, created_at timestamptz default now(), unique(user_id,week_start));
create table if not exists public.coach_notes (id uuid primary key default uuid_generate_v4(), user_id uuid not null references auth.users(id) on delete cascade, note_type text default 'coach', title text, body text, created_at timestamptz default now());
alter table public.coach_checkins enable row level security; alter table public.custom_drills enable row level security; alter table public.weekly_reviews enable row level security; alter table public.coach_notes enable row level security;
drop policy if exists "own coach checkins" on public.coach_checkins; create policy "own coach checkins" on public.coach_checkins for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
drop policy if exists "own custom drills" on public.custom_drills; create policy "own custom drills" on public.custom_drills for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
drop policy if exists "own weekly reviews" on public.weekly_reviews; create policy "own weekly reviews" on public.weekly_reviews for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
drop policy if exists "own coach notes" on public.coach_notes; create policy "own coach notes" on public.coach_notes for all using (auth.uid()=user_id) with check (auth.uid()=user_id);


-- Worksheet + Reading Mode v3.1 additions

create table if not exists public.daily_worksheets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  theme text,
  focus text,
  worksheet jsonb not null,
  created_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists public.worksheet_submissions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  worksheet_id uuid references public.daily_worksheets(id) on delete set null,
  answers jsonb not null,
  writing_response text,
  feedback jsonb,
  created_at timestamptz default now()
);

create table if not exists public.reading_assignments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  level text default 'B1',
  source_type text default 'ai_graded',
  source_title text,
  source_url text,
  reading_text text not null,
  vocabulary jsonb default '[]'::jsonb,
  questions jsonb default '[]'::jsonb,
  summary_prompt text,
  created_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists public.reading_submissions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assignment_id uuid references public.reading_assignments(id) on delete cascade,
  summary text not null,
  feedback jsonb,
  created_at timestamptz default now()
);

alter table public.daily_worksheets enable row level security;
alter table public.worksheet_submissions enable row level security;
alter table public.reading_assignments enable row level security;
alter table public.reading_submissions enable row level security;

create policy "own daily worksheets" on public.daily_worksheets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own worksheet submissions" on public.worksheet_submissions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own reading assignments" on public.reading_assignments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own reading submissions" on public.reading_submissions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- Fluency Lab v4 additions

create table if not exists public.speaking_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  prompt text not null,
  transcript text,
  self_rating int check (self_rating between 1 and 5),
  minutes_spoken int default 0,
  feedback jsonb,
  created_at timestamptz default now()
);

create table if not exists public.error_bank_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill text not null,
  error_pattern text not null,
  corrected_pattern text,
  explanation text,
  examples jsonb default '[]'::jsonb,
  severity int default 1 check (severity between 1 and 5),
  last_seen date default current_date,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, skill, error_pattern)
);

create table if not exists public.generated_drills (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill text,
  source_error_bank_id uuid references public.error_bank_items(id) on delete set null,
  drills jsonb not null,
  completed boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.weekly_assessments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  assessment jsonb not null,
  responses jsonb,
  feedback jsonb,
  created_at timestamptz default now(),
  unique(user_id, week_start)
);

create table if not exists public.recovery_plans (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  missed_days int default 0,
  plan jsonb not null,
  completed boolean default false,
  created_at timestamptz default now(),
  unique(user_id, date)
);

alter table public.speaking_sessions enable row level security;
alter table public.error_bank_items enable row level security;
alter table public.generated_drills enable row level security;
alter table public.weekly_assessments enable row level security;
alter table public.recovery_plans enable row level security;

create policy "own speaking sessions" on public.speaking_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own error bank items" on public.error_bank_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own generated drills" on public.generated_drills for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own weekly assessments" on public.weekly_assessments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own recovery plans" on public.recovery_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- Fluency Lab v4.1 Calendar + Sequential Unlock additions

create table if not exists public.study_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  start_date date default '2026-06-23',
  sequential_unlock boolean default true,
  required_daily_task text default 'worksheet',
  updated_at timestamptz default now()
);

alter table public.study_preferences enable row level security;
create policy "own study preferences" on public.study_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Helper note:
-- The app treats a day as complete when a worksheet submission exists for that date.
-- This keeps the course from moving ahead until the daily worksheet/writing task is submitted.


-- Fluency Lab v4.2 Verb Conjugation Lab additions

create table if not exists public.verb_practice_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  plan jsonb not null,
  answers jsonb,
  feedback jsonb,
  completed boolean default false,
  created_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists public.verb_errors (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  infinitive text,
  tense text,
  person text,
  student_answer text,
  correct_answer text,
  note text,
  created_at timestamptz default now()
);

create table if not exists public.verb_mastery (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tense text not null,
  verb_family text not null,
  score numeric default 1.5 check (score >= 0 and score <= 4),
  evidence text,
  updated_at timestamptz default now(),
  unique(user_id, tense, verb_family)
);

alter table public.verb_practice_sessions enable row level security;
alter table public.verb_errors enable row level security;
alter table public.verb_mastery enable row level security;

create policy "own verb practice sessions" on public.verb_practice_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own verb errors" on public.verb_errors for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own verb mastery" on public.verb_mastery for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- Fluency Lab v4.3 Daily Checklist additions

create table if not exists public.daily_completions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  verb_lab_done boolean default false,
  worksheet_done boolean default false,
  reading_done boolean default false,
  speaking_done boolean default false,
  required_complete boolean default false,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, date)
);

alter table public.daily_completions enable row level security;
create policy "own daily completions" on public.daily_completions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- The app still uses worksheet completion as the required unlock.
-- This table powers the daily checklist UI and optional tracking for verbs, reading, and speaking.


-- Fluency Lab v4.4 Smart Today + Time Mode additions

alter table public.study_preferences
  add column if not exists daily_time_goal int default 30,
  add column if not exists preferred_daily_mode text default 'normal';

create table if not exists public.daily_coach_summaries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  summary jsonb not null,
  created_at timestamptz default now(),
  unique(user_id, date)
);

alter table public.daily_coach_summaries enable row level security;
create policy "own daily coach summaries" on public.daily_coach_summaries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- Fluency Lab v4.5 Spanish Profile + Vos Forms additions

create table if not exists public.spanish_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  target_dialect text default 'Guatemala / Central America',
  include_vos boolean default false,
  feedback_strictness text default 'balanced',
  reading_preference text default 'mixed',
  preferred_topics text[] default array['Guatemala','education','coffee','travel','leadership']::text[],
  personal_context text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.spanish_profiles enable row level security;
create policy "own spanish profile" on public.spanish_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.study_preferences
  add column if not exists include_vos boolean default false,
  add column if not exists reading_preference text default 'mixed',
  add column if not exists feedback_strictness text default 'balanced';


-- Fluency Lab v4.6 Haber Perfect Tense Lab additions

create table if not exists public.haber_practice_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  plan jsonb not null,
  answers jsonb,
  feedback jsonb,
  completed boolean default false,
  created_at timestamptz default now(),
  unique(user_id, date)
);

create table if not exists public.haber_mastery (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  haber_tense text not null,
  score numeric default 1.5 check (score >= 0 and score <= 4),
  evidence text,
  updated_at timestamptz default now(),
  unique(user_id, haber_tense)
);

alter table public.haber_practice_sessions enable row level security;
alter table public.haber_mastery enable row level security;

create policy "own haber practice sessions" on public.haber_practice_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own haber mastery" on public.haber_mastery for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
