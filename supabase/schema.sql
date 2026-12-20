-- Фокус — схема базы данных для Supabase.
-- Вставь целиком в Supabase → SQL Editor → New query → Run.
-- Скрипт можно запускать повторно: он ничего не сломает.

create extension if not exists pgcrypto;

-- Проекты
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null,
  color       int  not null default 0,
  created_at  timestamptz not null default now()
);

-- Правила повторяющихся задач (weekdays: 0 = Пн … 6 = Вс)
create table if not exists public.recurring (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title       text not null,
  weekdays    int[] not null default '{}',
  project_id  uuid references public.projects(id) on delete set null,
  start_date  date not null default current_date,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Задачи
create table if not exists public.tasks (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title          text not null,
  notes          text not null default '',
  project_id     uuid references public.projects(id) on delete set null,
  date           date,                 -- день, на который стоит задача (null = Входящие)
  original_date  date,                 -- день, на который её поставили впервые
  recurring_id   uuid references public.recurring(id) on delete set null,
  status         text not null default 'open'
                 check (status in ('open', 'done', 'missed', 'cancelled')),
  done_at        timestamptz,
  carry_count    int  not null default 0,          -- сколько дней задача переезжала
  slips          date[] not null default '{}',     -- дни, в которые задача НЕ была сделана
  sort           double precision not null default 0,
  created_at     timestamptz not null default now(),
  constraint tasks_recurring_unique unique (recurring_id, original_date)
);

create index if not exists tasks_user_date_idx on public.tasks (user_id, date);

-- Доступ: каждый видит и меняет только свои строки
alter table public.projects  enable row level security;
alter table public.recurring enable row level security;
alter table public.tasks     enable row level security;

drop policy if exists "own projects"  on public.projects;
drop policy if exists "own recurring" on public.recurring;
drop policy if exists "own tasks"     on public.tasks;

create policy "own projects"  on public.projects  for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own recurring" on public.recurring for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own tasks"     on public.tasks     for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Права: только вошедший пользователь (роль authenticated), у анонимов доступа нет.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.projects, public.recurring, public.tasks to authenticated;
revoke all on public.projects, public.recurring, public.tasks from anon;
