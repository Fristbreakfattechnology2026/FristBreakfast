-- 0004: Sign-in needs the password AND the emailed code.
--
-- The app already refuses password-only sessions. This makes the database refuse them too, so
-- someone who only knows a password cannot read or change platform data through the API.
--
-- How it works: Supabase records how a session was created in the JWT "amr" claim. A
-- password-only session has just "password". A session from the emailed code has "otp"; one
-- from an invite or password-reset email link has "invite" / "recovery". Every role check
-- below now also requires one of those email-based methods.
--
-- Keep the method list in sync with EMAIL_METHODS in src/lib/supabase/amr.ts.
-- Safe to run more than once.

create or replace function public.session_email_verified() returns boolean
language sql stable as $$
  select coalesce((
    select bool_or(m->>'method' in ('otp','magiclink','invite','recovery','email/signup','email_change'))
    from jsonb_array_elements(coalesce(auth.jwt()->'amr', '[]'::jsonb)) as m
  ), false)
$$;

create or replace function public.has_role(r app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select public.session_email_verified()
     and exists (select 1 from public.user_roles where user_id = auth.uid() and role = r)
$$;

create or replace function public.has_any_role(rs app_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select public.session_email_verified()
     and exists (select 1 from public.user_roles where user_id = auth.uid() and role = any(rs))
$$;

-- is_staff() calls has_any_role(), so it picks up the new rule automatically.
