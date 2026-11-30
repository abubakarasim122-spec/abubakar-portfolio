begin;

create table if not exists public.hr_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  position text not null,
  experience_years integer not null,
  cover_note text not null,
  cv_path text not null,
  status text not null default 'New',
  created_at timestamptz not null default now(),
  constraint applications_full_name_length
    check (char_length(btrim(full_name)) between 2 and 120),
  constraint applications_email_format
    check (email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  constraint applications_phone_length
    check (char_length(btrim(phone)) between 7 and 30),
  constraint applications_phone_format
    check (phone ~ '^[+()0-9 .-]+$'),
  constraint applications_position_allowed
    check (position in (
      'Frontend Engineer',
      'Backend Engineer',
      'Full-stack Engineer',
      'Product Designer',
      'Product Manager',
      'QA Engineer',
      'DevOps Engineer',
      'Marketing Specialist',
      'Sales Representative',
      'HR Generalist'
    )),
  constraint applications_experience_range
    check (experience_years between 0 and 60),
  constraint applications_cover_note_length
    check (char_length(btrim(cover_note)) between 20 and 2000),
  constraint applications_cv_path_format
    check (cv_path ~ '^cvs/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx)$'),
  constraint applications_status_allowed
    check (status in ('New', 'Reviewed', 'Shortlisted', 'Rejected'))
);

create index if not exists applications_created_at_idx
  on public.applications (created_at desc);
create index if not exists applications_position_idx
  on public.applications (position);
create index if not exists applications_status_idx
  on public.applications (status);
create index if not exists applications_email_lower_idx
  on public.applications (lower(email));
create index if not exists applications_full_name_lower_idx
  on public.applications (lower(full_name));

create or replace function public.is_hr_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.hr_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_hr_user() from public;
grant execute on function public.is_hr_user() to authenticated;

alter table public.hr_users enable row level security;
alter table public.applications enable row level security;

revoke all on table public.hr_users from anon, authenticated;
revoke all on table public.applications from anon, authenticated;
grant select on table public.hr_users to authenticated;
grant insert on table public.applications to anon, authenticated;
grant select, update on table public.applications to authenticated;
grant all on table public.hr_users, public.applications to service_role;

drop policy if exists hr_users_self_select on public.hr_users;
create policy hr_users_self_select
on public.hr_users
for select
to authenticated
using (user_id = auth.uid());

drop policy if exists applications_public_insert on public.applications;
create policy applications_public_insert
on public.applications
for insert
to anon, authenticated
with check (status = 'New');

drop policy if exists applications_hr_select on public.applications;
create policy applications_hr_select
on public.applications
for select
to authenticated
using (public.is_hr_user());

drop policy if exists applications_hr_update on public.applications;
create policy applications_hr_update
on public.applications
for update
to authenticated
using (public.is_hr_user())
with check (public.is_hr_user());

create or replace function public.set_application_insert_defaults()
returns trigger
language plpgsql
as $$
begin
  if auth.role() in ('anon', 'authenticated') then
    new.id := gen_random_uuid();
    new.status := 'New';
    new.created_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists applications_set_insert_defaults
on public.applications;
create trigger applications_set_insert_defaults
before insert on public.applications
for each row execute function public.set_application_insert_defaults();

create or replace function public.protect_application_fields()
returns trigger
language plpgsql
as $$
begin
  if auth.role() = 'authenticated' and (
    new.id,
    new.full_name,
    new.email,
    new.phone,
    new.position,
    new.experience_years,
    new.cover_note,
    new.cv_path,
    new.created_at
  ) is distinct from (
    old.id,
    old.full_name,
    old.email,
    old.phone,
    old.position,
    old.experience_years,
    old.cover_note,
    old.cv_path,
    old.created_at
  ) then
    raise exception 'Only application status may be updated by HR.';
  end if;
  return new;
end;
$$;

drop trigger if exists applications_protect_fields
on public.applications;
create trigger applications_protect_fields
before update on public.applications
for each row execute function public.protect_application_fields();

create table if not exists public.application_rate_limits (
  rate_key text primary key,
  window_start timestamptz not null default now(),
  request_count integer not null default 1 check (request_count > 0)
);

alter table public.application_rate_limits enable row level security;
revoke all on table public.application_rate_limits from anon, authenticated;
grant all on table public.application_rate_limits to service_role;

create or replace function public.check_application_rate_limit(
  p_rate_key text,
  p_max_requests integer default 5,
  p_window_seconds integer default 3600
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_count integer;
begin
  if p_rate_key is null or char_length(p_rate_key) > 128 then
    raise exception 'Invalid rate-limit key.';
  end if;

  insert into public.application_rate_limits (
    rate_key,
    window_start,
    request_count
  )
  values (p_rate_key, v_now, 1)
  on conflict (rate_key) do update
  set
    request_count = case
      when public.application_rate_limits.window_start
        <= v_now - make_interval(secs => p_window_seconds)
      then 1
      else public.application_rate_limits.request_count + 1
    end,
    window_start = case
      when public.application_rate_limits.window_start
        <= v_now - make_interval(secs => p_window_seconds)
      then v_now
      else public.application_rate_limits.window_start
    end
  returning request_count into v_count;

  delete from public.application_rate_limits
  where window_start < v_now - interval '24 hours';

  return v_count <= p_max_requests;
end;
$$;

revoke all on function public.check_application_rate_limit(text, integer, integer)
from public;
grant execute on function public.check_application_rate_limit(text, integer, integer)
to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cvs',
  'cvs',
  false,
  5242880,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists cvs_hr_select on storage.objects;
create policy cvs_hr_select
on storage.objects
for select
to authenticated
using (bucket_id = 'cvs' and public.is_hr_user());

-- Create the first HR user with scripts/create-hr-user.mjs, or manually:
-- insert into public.hr_users (user_id)
-- values ('AUTH_USER_UUID')
-- on conflict (user_id) do nothing;

commit;
