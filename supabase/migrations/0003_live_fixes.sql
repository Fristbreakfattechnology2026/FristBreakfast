-- ─────────────────────────────────────────────────────────────
-- 0003 · Fixes and starter data needed by the live platform
-- Safe to run more than once.
-- ─────────────────────────────────────────────────────────────

-- 1) Status changes must be able to write their history row.
--    The trigger ran with the caller's rights, and nobody may insert into
--    request_events directly, so every status change by a real user failed.
create or replace function public.check_request_transition() returns trigger
language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  if new.status = old.status then return new; end if;
  ok := case old.status
    when 'Submitted'    then new.status in ('Under review','Cancelled')
    when 'Under review' then new.status in ('Approved','Cancelled')
    when 'Approved'     then new.status in ('Scheduled','Cancelled')
    when 'Scheduled'    then new.status in ('Packed','Cancelled','Approved')
    when 'Packed'       then new.status in ('Dispatched','Cancelled')
    when 'Dispatched'   then new.status in ('Delivered','Approved')  -- Approved = failed delivery, re-plan
    else false end;
  if not ok then raise exception 'Invalid request transition % -> %', old.status, new.status; end if;
  insert into public.request_events (request_id, status, by_user) values (new.id, new.status, auth.uid());
  return new;
end $$;

-- 2) Record the first "Submitted" event when a request is created.
create or replace function public.log_request_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.request_events (request_id, status, by_user) values (new.id, new.status, auth.uid());
  return new;
end $$;
drop trigger if exists request_created on public.school_requests;
create trigger request_created after insert on public.school_requests
  for each row execute function public.log_request_created();

-- 3) Who created what is filled in automatically.
alter table public.school_requests alter column created_by set default auth.uid();
alter table public.school_notes    alter column author     set default auth.uid();
alter table public.expenses        alter column created_by set default auth.uid();
alter table public.inventory_transactions alter column created_by set default auth.uid();

-- 4) The stock view must respect row-level security (it bypassed it).
alter view public.inventory set (security_invoker = true);

-- 5) People can update their own display name.
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- 6) Staff can see colleagues' names (e.g. "approved by"), nothing else.
drop policy if exists "staff read profiles" on public.profiles;
create policy "staff read profiles" on public.profiles for select using (public.is_staff());

-- 7) Enquiry status values the inbox uses.
alter table public.enquiries drop constraint if exists enquiries_status_check;
alter table public.enquiries add constraint enquiries_status_check check (status in ('New','Contacted','Closed'));

-- 8) Starter data: settings row, the confirmed breakfast package and its items.
--    Unit costs start at 0 until the team records real supplier prices.
insert into public.settings (id, counting_method, notifications, cost_spike_threshold)
values (1,
  'A breakfast counts as delivered only after the school confirms receipt.',
  '{"request_submitted":true,"request_confirmed":true,"stock_low":true,"confirmation_missing":true,"packing_reminder":true,"payment_outstanding":true,"cost_spike":true,"enquiry_received":true}'::jsonb,
  20)
on conflict (id) do nothing;

do $$
declare banana uuid; bar uuid; juice uuid; bag uuid; pkg uuid;
begin
  if not exists (select 1 from public.breakfast_packages) then
    insert into public.products (name, category, unit) values ('Banana', 'Fruits', 'pc') returning id into banana;
    insert into public.products (name, category, unit, allergens) values ('Nutty bar', 'Nutrition bars', 'pc', 'Contains nuts') returning id into bar;
    insert into public.products (name, category, unit) values ('Fruit juice (200 ml)', 'Juices', 'pack') returning id into juice;
    insert into public.products (name, category, unit) values ('Paper bag', 'Packaging', 'pc') returning id into bag;
    insert into public.breakfast_packages (name, region) values ('Standard breakfast', 'Tiptur') returning id into pkg;
    insert into public.breakfast_package_items (package_id, product_id, qty) values
      (pkg, banana, 1), (pkg, bar, 1), (pkg, juice, 1), (pkg, bag, 1);
  end if;
end $$;
