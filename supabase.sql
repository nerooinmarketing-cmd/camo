-- KARACİHAN CAMİ KURAN KURSU KAYIT SİSTEMİ
-- Supabase SQL Editor içine tek seferde çalıştırın.

create extension if not exists pgcrypto;

create table if not exists public.app_settings (
  id int primary key default 1,
  max_capacity int not null default 250 check (max_capacity >= 0),
  registration_open boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint only_one_settings_row check (id = 1)
);

insert into public.app_settings (id, max_capacity, registration_open)
values (1, 250, true)
on conflict (id) do nothing;

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  serial_no bigserial unique,
  student_name text not null,
  student_surname text not null,
  tc_no varchar(11) not null unique,
  birth_date date not null,
  gender text not null check (gender in ('Kız', 'Erkek')),
  age int not null check (age between 7 and 14),
  student_address text not null,
  parent_name text not null,
  parent_surname text not null,
  parent_address text not null,
  parent_gsm varchar(20) not null,
  status text not null default 'active' check (status in ('active', 'deleted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_students_created_at on public.students (created_at desc);
create index if not exists idx_students_gender on public.students (gender);
create index if not exists idx_students_age on public.students (age);
create index if not exists idx_students_status on public.students (status);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_students_updated_at on public.students;
create trigger trg_students_updated_at
before update on public.students
for each row execute function public.set_updated_at();

drop trigger if exists trg_app_settings_updated_at on public.app_settings;
create trigger trg_app_settings_updated_at
before update on public.app_settings
for each row execute function public.set_updated_at();

alter table public.students enable row level security;
alter table public.app_settings enable row level security;

-- Bu projede tarayıcı doğrudan Supabase'e bağlanmaz.
-- Tüm işlemler Netlify Functions içinden service role key ile yapılır.
-- Bu yüzden herkese açık RLS policy oluşturulmadı.
