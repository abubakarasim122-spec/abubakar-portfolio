-- Run in the Supabase SQL Editor after creating an Auth user.
-- Replace the UUID with the user ID from Authentication > Users.

insert into public.hr_users (user_id)
values ('00000000-0000-4000-8000-000000000000')
on conflict (user_id) do nothing;
