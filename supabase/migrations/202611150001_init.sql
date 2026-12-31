
create table if not exists public.exams (
  id text primary key,
  name text not null,
  category text not null check (category in ('board','entrance','government','coding')),
  description text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.subjects (
  id text primary key,
  name text not null unique,
  slug text not null unique,
  icon text not null default 'book-open',
  color text not null default 'teal'
);

create table if not exists public.topics (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.exam_topics (
  exam_id text not null references public.exams(id) on delete cascade,
  topic_id text not null references public.topics(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (exam_id, topic_id)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  exam_id text references public.exams(id) on delete set null,
  class_level text not null default '',
  target_date date,
  daily_minutes integer not null default 120 check (daily_minutes between 15 and 720),
  timezone text not null default 'Asia/Kolkata',
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_subjects (
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id text not null references public.subjects(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, subject_id)
);

create table if not exists public.questions (
  id text primary key,
  topic_id text not null references public.topics(id) on delete cascade,
  owner_user_id uuid references auth.users(id) on delete cascade,
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  answer_index integer not null check (answer_index >= 0 and answer_index < jsonb_array_length(options)),
  explanation text not null default '',
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  source text not null default 'seed' check (source in ('seed','llm','teacher')),
  active boolean not null default true,
  reviewed boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists questions_topic_active_idx on public.questions(topic_id, difficulty) where active;

create table if not exists public.diagnostic_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_id text not null references public.exams(id),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  question_count integer not null default 0 check (question_count >= 0),
  correct_count integer not null default 0 check (correct_count between 0 and question_count),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  source text not null default 'diagnostic' check (source in ('diagnostic','practice')),
  unique(id, user_id)
);
create index if not exists diagnostic_attempts_user_recent_idx on public.diagnostic_attempts(user_id, completed_at desc);

create table if not exists public.diagnostic_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references public.questions(id),
  selected_index integer not null check (selected_index between 0 and 3),
  is_correct boolean not null,
  time_spent_seconds integer not null default 0 check (time_spent_seconds >= 0),
  created_at timestamptz not null default now(),
  unique(attempt_id, question_id),
  foreign key (attempt_id, user_id) references public.diagnostic_attempts(id, user_id) on delete cascade
);
create index if not exists diagnostic_answers_user_idx on public.diagnostic_answers(user_id, created_at desc);

create table if not exists public.topic_scores (
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_id text not null references public.exams(id) on delete cascade,
  topic_id text not null references public.topics(id) on delete cascade,
  score numeric(5,2) not null check (score between 0 and 100),
  band text not null check (band in ('Weak','Average','Strong')),
  questions_attempted integer not null default 0 check (questions_attempted >= 0),
  correct_count integer not null default 0 check (correct_count between 0 and questions_attempted),
  average_time_seconds numeric(8,2) not null default 0 check (average_time_seconds >= 0),
  updated_at timestamptz not null default now(),
  primary key(user_id, exam_id, topic_id)
);

create table if not exists public.roadmap_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_id text not null references public.exams(id) on delete cascade,
  plan_date date not null,
  title text not null default 'Study session',
  is_revision boolean not null default false,
  is_mock_test boolean not null default false,
  created_at timestamptz not null default now(),
  unique(user_id, plan_date, exam_id)
);
create index if not exists roadmap_days_user_date_idx on public.roadmap_days(user_id, plan_date);

create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  roadmap_day_id uuid references public.roadmap_days(id) on delete set null,
  topic_id text references public.topics(id) on delete set null,
  exam_id text references public.exams(id) on delete cascade,
  title text not null,
  task_type text not null check (task_type in ('learn','video','practice','quiz','revision','mock')),
  estimated_minutes integer not null default 20 check (estimated_minutes between 1 and 720),
  question_count integer check (question_count is null or question_count >= 0),
  materials jsonb not null default '[]'::jsonb check (jsonb_typeof(materials) = 'array'),
  status text not null default 'pending' check (status in ('pending','completed','rescheduled','skipped')),
  completed_at timestamptz,
  rescheduled_from date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists study_tasks_user_day_idx on public.study_tasks(user_id, roadmap_day_id, sort_order);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  exam_id text references public.exams(id) on delete cascade,
  subject_id text references public.subjects(id) on delete cascade,
  topic_id text references public.topics(id) on delete cascade,
  resource_type text not null check (resource_type in ('youtube_video','youtube_playlist','telegram','article','worksheet')),
  title text not null,
  url text not null,
  channel_name text not null default '',
  view_count bigint not null default 0 check (view_count >= 0),
  relevance_score numeric(6,3) not null default 0,
  trusted_source boolean not null default false,
  is_public boolean not null default false,
  verified boolean not null default false,
  source text not null default 'curated' check (source in ('curated','youtube_api','student_submission')),
  last_verified_at timestamptz,
  verified_source_url text not null default '',
  created_at timestamptz not null default now(),
  unique(resource_type, url)
);
create index if not exists resources_verified_topic_idx on public.resources(topic_id, verified, is_public) where verified and is_public;

create table if not exists public.telegram_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_id text references public.exams(id) on delete set null,
  subject_id text references public.subjects(id) on delete set null,
  channel_name text not null check (length(channel_name) between 2 and 120),
  url text not null check (url ~ '^https://t\.me/[A-Za-z0-9_+/.-]+/?$'),
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  review_note text not null default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists telegram_submissions_owner_idx on public.telegram_submissions(user_id, created_at desc);

create table if not exists public.free_test_series (
  id text primary key,
  exam_id text not null references public.exams(id) on delete cascade,
  subject_id text references public.subjects(id) on delete set null,
  title text not null,
  provider text not null,
  url text not null,
  resource_type text not null check (resource_type in ('official_papers','free_mock','practice_bank','previous_year_papers')),
  description text not null default '',
  is_official boolean not null default false,
  is_free boolean not null default true check (is_free),
  verified_at date,
  verified_source_url text not null default ''
);
create index if not exists free_test_series_exam_subject_idx on public.free_test_series(exam_id, subject_id);

create table if not exists public.mock_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_id text not null references public.exams(id),
  subject_id text references public.subjects(id),
  name text not null default 'Practice test',
  source text not null default 'built_in' check (source in ('built_in','manual','external')),
  question_count integer not null default 0 check (question_count >= 0),
  correct_count integer not null default 0 check (correct_count between 0 and question_count),
  score numeric(7,2) not null default 0,
  accuracy numeric(5,2) not null default 0 check (accuracy between 0 and 100),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  average_time_per_question numeric(8,2) not null default 0 check (average_time_per_question >= 0),
  taken_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique(id, user_id)
);
create index if not exists mock_attempts_user_trend_idx on public.mock_attempts(user_id, taken_at desc);

create table if not exists public.mock_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text references public.questions(id) on delete set null,
  topic_id text references public.topics(id) on delete set null,
  selected_index integer check (selected_index is null or selected_index between 0 and 3),
  is_correct boolean not null,
  time_spent_seconds integer not null default 0 check (time_spent_seconds >= 0),
  created_at timestamptz not null default now(),
  foreign key (attempt_id, user_id) references public.mock_attempts(id, user_id) on delete cascade
);

create table if not exists public.mentor_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_id uuid references public.diagnostic_attempts(id) on delete set null,
  question_id text references public.questions(id) on delete set null,
  role text not null check (role in ('user','assistant')),
  content text not null check (length(content) between 1 and 6000),
  created_at timestamptz not null default now()
);
create index if not exists mentor_messages_user_recent_idx on public.mentor_messages(user_id, created_at desc);

create table if not exists public.reminder_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  local_time time not null default '18:00',
  timezone text not null default 'Asia/Kolkata',
  weekdays smallint[] not null default array[1,2,3,4,5,6,7]::smallint[],
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users for each row execute procedure public.handle_new_user();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
drop trigger if exists reminder_preferences_updated_at on public.reminder_preferences;
create trigger reminder_preferences_updated_at before update on public.reminder_preferences for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.profile_subjects enable row level security;
alter table public.exams enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.exam_topics enable row level security;
alter table public.questions enable row level security;
alter table public.diagnostic_attempts enable row level security;
alter table public.diagnostic_answers enable row level security;
alter table public.topic_scores enable row level security;
alter table public.roadmap_days enable row level security;
alter table public.study_tasks enable row level security;
alter table public.resources enable row level security;
alter table public.telegram_submissions enable row level security;
alter table public.free_test_series enable row level security;
alter table public.mock_attempts enable row level security;
alter table public.mock_answers enable row level security;
alter table public.mentor_messages enable row level security;
alter table public.reminder_preferences enable row level security;

create policy "active exams are public" on public.exams for select using (active);
create policy "subjects are public" on public.subjects for select using (true);
create policy "topics are public" on public.topics for select using (true);
create policy "exam topic map is public" on public.exam_topics for select using (true);
create policy "active questions are public" on public.questions for select using (active and reviewed);
create policy "question owner can read private generated questions" on public.questions for select using (owner_user_id = auth.uid());
create policy "question owner can insert generated questions" on public.questions for insert with check (owner_user_id = auth.uid() and source = 'llm' and reviewed = false);
create policy "verified public resources are readable" on public.resources for select using (verified and is_public);
create policy "free test series are public" on public.free_test_series for select using (is_free);

create policy "profile owner can read" on public.profiles for select using (auth.uid() = id);
create policy "profile owner can insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profile owner can update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profile subject owner can read" on public.profile_subjects for select using (auth.uid() = user_id);
create policy "profile subject owner can insert" on public.profile_subjects for insert with check (auth.uid() = user_id);
create policy "profile subject owner can delete" on public.profile_subjects for delete using (auth.uid() = user_id);

create policy "attempt owner can read" on public.diagnostic_attempts for select using (auth.uid() = user_id);
create policy "attempt owner can insert" on public.diagnostic_attempts for insert with check (auth.uid() = user_id);
create policy "attempt owner can update" on public.diagnostic_attempts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "answer owner can read" on public.diagnostic_answers for select using (auth.uid() = user_id);
create policy "answer owner can insert" on public.diagnostic_answers for insert with check (auth.uid() = user_id);
create policy "score owner can read" on public.topic_scores for select using (auth.uid() = user_id);
create policy "score owner can insert" on public.topic_scores for insert with check (auth.uid() = user_id);
create policy "score owner can update" on public.topic_scores for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "roadmap owner can read" on public.roadmap_days for select using (auth.uid() = user_id);
create policy "roadmap owner can insert" on public.roadmap_days for insert with check (auth.uid() = user_id);
create policy "roadmap owner can update" on public.roadmap_days for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "task owner can read" on public.study_tasks for select using (auth.uid() = user_id);
create policy "task owner can insert" on public.study_tasks for insert with check (auth.uid() = user_id);
create policy "task owner can update" on public.study_tasks for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "telegram submission owner can read" on public.telegram_submissions for select using (auth.uid() = user_id);
create policy "telegram submission owner can submit" on public.telegram_submissions for insert with check (auth.uid() = user_id and status = 'pending');

create policy "mock attempt owner can read" on public.mock_attempts for select using (auth.uid() = user_id);
create policy "mock attempt owner can insert" on public.mock_attempts for insert with check (auth.uid() = user_id);
create policy "mock attempt owner can update" on public.mock_attempts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "mock answer owner can read" on public.mock_answers for select using (auth.uid() = user_id);
create policy "mock answer owner can insert" on public.mock_answers for insert with check (auth.uid() = user_id);

create policy "mentor message owner can read" on public.mentor_messages for select using (auth.uid() = user_id);
create policy "mentor message owner can insert" on public.mentor_messages for insert with check (auth.uid() = user_id);
create policy "reminder owner can read" on public.reminder_preferences for select using (auth.uid() = user_id);
create policy "reminder owner can insert" on public.reminder_preferences for insert with check (auth.uid() = user_id);
create policy "reminder owner can update" on public.reminder_preferences for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke all on public.profiles, public.profile_subjects, public.diagnostic_attempts, public.diagnostic_answers,
  public.topic_scores, public.roadmap_days, public.study_tasks,
  public.telegram_submissions, public.mock_attempts, public.mock_answers,
  public.mentor_messages, public.reminder_preferences from anon;
grant select on public.exams, public.subjects, public.topics, public.exam_topics,
  public.resources, public.free_test_series to anon, authenticated;
grant select (id, topic_id, prompt, options, difficulty, source) on public.questions to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.profile_subjects to authenticated;
grant select, insert, update on public.diagnostic_attempts to authenticated;
grant select, insert on public.diagnostic_answers to authenticated;
grant select, insert, update on public.topic_scores to authenticated;
grant select, insert, update on public.roadmap_days, public.study_tasks to authenticated;
grant select, insert on public.telegram_submissions to authenticated;
grant select, insert, update on public.mock_attempts to authenticated;
grant select, insert on public.mock_answers to authenticated;
grant select, insert on public.mentor_messages to authenticated;
grant select, insert, update on public.reminder_preferences to authenticated;
