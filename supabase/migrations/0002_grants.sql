-- ─────────────────────────────────────────────────────────────
-- 0002 · Table privileges for the Data API roles
--
-- Newer Supabase projects do not grant the API roles access to
-- tables created in SQL. Without these grants every request fails
-- with "permission denied" (42501), even with the secret key.
--
-- Row-level security (enabled in 0001) still decides WHICH rows each
-- signed-in user may see or change; these grants only open the door.
-- Safe to run more than once.
-- ─────────────────────────────────────────────────────────────

grant usage on schema public to anon, authenticated, service_role;

-- Server-side code (secret key): full access, bypasses RLS by design.
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all routines  in schema public to service_role;

-- Signed-in team members: table access, filtered by RLS policies.
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all routines in schema public to authenticated;

-- Public website visitors: may only submit an enquiry (RLS requires consent).
revoke all on all tables in schema public from anon;
grant insert on public.enquiries to anon;

-- Apply the same rules to anything created later in this schema.
alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant all on routines  to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
alter default privileges in schema public grant execute on routines to authenticated;
