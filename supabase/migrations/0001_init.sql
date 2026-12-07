-- ============================================================================
-- First Breakfast — initial schema (PostgreSQL / Supabase)
-- Mirrors src/lib/domain/types.ts. Run with: supabase db push
-- Principles: aggregate school-level data only (no student records),
-- financial / operational / permission data separated, every sensitive
-- action audited, RLS on every table.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- roles ----
create type app_role as enum ('super_admin', 'management', 'ops', 'volunteer_coord', 'finance', 'school_rep', 'volunteer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  school_id uuid,           -- set for school_rep
  volunteer_id uuid,        -- set for volunteer
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  primary key (user_id, role)
);

-- security definer helpers (pattern reused from Aruna / Kridhya admin RLS)
create or replace function public.has_role(r app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = r)
$$;

create or replace function public.has_any_role(rs app_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = any(rs))
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_any_role(array['super_admin','management','ops','volunteer_coord','finance']::app_role[])
$$;

-- ------------------------------------------------------------- schools ----
create type school_status as enum ('Lead','Contacted','Meeting scheduled','Assessment in progress','Approved for pilot','Active','Temporarily paused','Closed');

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null default '',
  area text not null default '',
  region text not null default 'Bengaluru',
  principal text not null default '',
  phone text not null default '',
  email text not null default '',
  students_needing_support int not null default 0 check (students_needing_support >= 0),
  preferred_qty int not null default 0 check (preferred_qty >= 0),
  delivery_days text[] not null default '{}',
  instructions text not null default '',
  status school_status not null default 'Lead',
  first_engaged date,
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.school_contacts (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null, role text not null default '', phone text, email text,
  is_authorised boolean not null default false
);

create table public.school_notes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  author uuid references auth.users(id), body text not null,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------- products & packages ----
create type product_category as enum ('Fruits','Nutrition bars','Juices','Packaging','Other supplies');
create type supply_type as enum ('paid','discounted','donation');

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null, contact text, phone text, email text, location text,
  supply_type supply_type not null default 'paid',
  delivery_terms text, payment_status text not null default 'Up to date',
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category product_category not null,
  supplier_id uuid references public.suppliers(id),
  unit text not null default 'pc',
  unit_cost numeric(10,2) not null default 0 check (unit_cost >= 0),
  expiry date, storage text, allergens text, specs text,
  active boolean not null default true
);

create table public.supplier_products (
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quoted_price numeric(10,2), agreed_price numeric(10,2),
  primary key (supplier_id, product_id)
);

create table public.breakfast_packages (
  id uuid primary key default gen_random_uuid(),
  name text not null, region text not null, active boolean not null default true
);

create table public.breakfast_package_items (
  package_id uuid not null references public.breakfast_packages(id) on delete cascade,
  product_id uuid not null references public.products(id),
  qty int not null check (qty > 0),
  primary key (package_id, product_id)
);

-- ---------------------------------------------------------- inventory ----
create type inventory_tx_type as enum ('received','donated','used','wastage','adjustment');

create table public.inventory_transactions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id),
  qty int not null,                         -- + in / − out
  type inventory_tx_type not null,
  unit_value numeric(10,2) not null default 0,
  ref text not null default '',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index on public.inventory_transactions (product_id);

create view public.inventory as
  select product_id, sum(qty)::int as on_hand from public.inventory_transactions group by product_id;

-- ------------------------------------------------------- procurement ----
create type po_status as enum ('Requested','Quoted','Ordered','Received','Paid');

create table public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id),
  kind supply_type not null,
  status po_status not null default 'Requested',
  invoice_no text, created_at timestamptz not null default now(),
  received_at timestamptz, paid_at timestamptz
);

create table public.purchase_order_items (
  po_id uuid not null references public.purchase_orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  qty int not null check (qty > 0),
  unit_price numeric(10,2) not null default 0,
  market_price numeric(10,2) not null default 0,
  primary key (po_id, product_id)
);

-- ----------------------------------------------------------- requests ----
create type request_status as enum ('Submitted','Under review','Approved','Scheduled','Packed','Dispatched','Delivered','Cancelled');

create table public.school_requests (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id),
  requested_date date not null,
  qty int not null check (qty > 0),
  package_id uuid not null references public.breakfast_packages(id),
  special text not null default '', comments text not null default '',
  status request_status not null default 'Submitted',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
-- duplicate protection: one live request per school per day
create unique index school_requests_no_dupes on public.school_requests (school_id, requested_date) where status <> 'Cancelled';

create table public.request_events (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.school_requests(id) on delete cascade,
  status request_status not null, note text, by_user uuid references auth.users(id),
  at timestamptz not null default now()
);

-- enforce the workflow in the database, not only the UI
create or replace function public.check_request_transition() returns trigger
language plpgsql as $$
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
create trigger request_transition before update of status on public.school_requests
  for each row execute function public.check_request_transition();

-- ---------------------------------------------------------- volunteers ----
create table public.volunteers (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, phone text, area text,
  availability text[] not null default '{}', preferred text[] not null default '{}',
  skills text, registered_at date not null default current_date,
  status text not null default 'Pending' check (status in ('Pending','Active','Inactive')),
  safeguarding_approved boolean not null default false
);

create table public.volunteer_activities (
  id uuid primary key default gen_random_uuid(),
  type text not null, title text not null, activity_date date not null,
  start_time time, end_time time, location text,
  packing_batch_id uuid, notified boolean not null default false
);

create table public.volunteer_assignments (
  activity_id uuid not null references public.volunteer_activities(id) on delete cascade,
  volunteer_id uuid not null references public.volunteers(id),
  attended boolean, hours numeric(4,1) not null default 0 check (hours >= 0),
  primary key (activity_id, volunteer_id)
);

-- ------------------------------------------------- packing & delivery ----
create table public.packing_batches (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.school_requests(id),
  package_id uuid not null references public.breakfast_packages(id),
  qty int not null check (qty > 0),
  packing_date date not null,
  status text not null default 'Planned' check (status in ('Planned','In progress','Completed')),
  started_at timestamptz, completed_at timestamptz,
  packed int not null default 0 check (packed >= 0 and packed <= qty),
  checklist jsonb not null default '{}'::jsonb
);

create table public.packing_batch_items (
  batch_id uuid not null references public.packing_batches(id) on delete cascade,
  product_id uuid not null references public.products(id),
  required int not null, wastage int not null default 0,
  primary key (batch_id, product_id)
);

create type delivery_status as enum ('Planned','Ready for dispatch','Dispatched','Delivered','Partially delivered','Failed / rescheduled');

create table public.deliveries (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.school_requests(id),
  batch_id uuid references public.packing_batches(id),
  school_id uuid not null references public.schools(id),
  delivery_date date not null,
  planned int not null, dispatched int, delivered int,
  volunteer_id uuid references public.volunteers(id),
  vehicle text, dispatch_time time,
  status delivery_status not null default 'Planned',
  confirmed_by text, confirmed_at timestamptz,
  issue text, comments text,
  check (delivered is null or dispatched is null or delivered <= dispatched)
);

create table public.delivery_items (
  delivery_id uuid not null references public.deliveries(id) on delete cascade,
  product_id uuid not null references public.products(id),
  qty int not null,
  primary key (delivery_id, product_id)
);

-- ------------------------------------------------------------ finance ----
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  expense_date date not null,
  category text not null,
  amount numeric(12,2) not null check (amount > 0),
  description text not null,
  school_id uuid references public.schools(id),
  supplier_id uuid references public.suppliers(id),
  po_id uuid references public.purchase_orders(id),
  funding_source text not null default 'Operating funds',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  contribution_date date not null,
  type text not null check (type in ('Cash','In-kind')),
  source text not null, amount numeric(12,2) not null check (amount > 0),
  description text
);

-- ------------------------------------------------- feedback & enquiries ----
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id),
  feedback_date date not null default current_date,
  rating int not null check (rating between 1 and 5),
  comment text
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null, name text not null, email text not null, phone text, org text,
  message text, details jsonb not null default '{}'::jsonb,
  consent_at timestamptz not null,            -- consent is mandatory on public forms
  status text not null default 'New',
  created_at timestamptz not null default now()
);

create table public.settings (
  id int primary key default 1 check (id = 1),
  counting_method text not null,
  notifications jsonb not null,
  cost_spike_threshold int not null default 20
);

-- ---------------------------------------------------------- audit log ----
create table public.audit_logs (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid, table_name text not null, row_id text, action text not null, diff jsonb
);

create or replace function public.audit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (actor, table_name, row_id, action, diff)
  values (auth.uid(), tg_table_name, coalesce((to_jsonb(new)->>'id'), (to_jsonb(old)->>'id')), tg_op,
          case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return coalesce(new, old);
end $$;

do $$ declare t text; begin
  foreach t in array array['schools','school_requests','packing_batches','deliveries','expenses','contributions','purchase_orders','inventory_transactions','volunteers','user_roles','settings'] loop
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$s for each row execute function public.audit()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- RLS ----
do $$ declare t text; begin
  foreach t in array array['profiles','user_roles','schools','school_contacts','school_notes','suppliers','products','supplier_products','breakfast_packages','breakfast_package_items','inventory_transactions','purchase_orders','purchase_order_items','school_requests','request_events','volunteers','volunteer_activities','volunteer_assignments','packing_batches','packing_batch_items','deliveries','delivery_items','expenses','contributions','feedback','enquiries','settings','audit_logs'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- profiles / roles
create policy "own profile" on public.profiles for select using (id = auth.uid() or public.has_role('super_admin'));
create policy "own roles" on public.user_roles for select using (user_id = auth.uid() or public.has_role('super_admin'));
create policy "admin manages roles" on public.user_roles for all using (public.has_role('super_admin')) with check (public.has_role('super_admin'));

-- operations: management + ops; school reps see ONLY their own school
create policy "ops read schools" on public.schools for select using (
  public.has_any_role(array['super_admin','management','ops']::app_role[])
  or (public.has_role('school_rep') and id = (select school_id from public.profiles where id = auth.uid()))
);
create policy "ops write schools" on public.schools for all using (public.has_any_role(array['super_admin','management','ops']::app_role[])) with check (public.has_any_role(array['super_admin','management','ops']::app_role[]));
create policy "ops notes" on public.school_notes for all using (public.has_any_role(array['super_admin','management','ops']::app_role[]));
create policy "ops contacts" on public.school_contacts for all using (public.has_any_role(array['super_admin','management','ops']::app_role[]));

create policy "requests read" on public.school_requests for select using (
  public.has_any_role(array['super_admin','management','ops']::app_role[])
  or (public.has_role('school_rep') and school_id = (select school_id from public.profiles where id = auth.uid()))
);
create policy "requests write" on public.school_requests for all using (public.has_any_role(array['super_admin','management','ops']::app_role[]));
create policy "request events read" on public.request_events for select using (public.has_any_role(array['super_admin','management','ops']::app_role[]));

create policy "packing" on public.packing_batches for all using (public.has_any_role(array['super_admin','management','ops','volunteer_coord']::app_role[]));
create policy "packing items" on public.packing_batch_items for all using (public.has_any_role(array['super_admin','management','ops','volunteer_coord']::app_role[]));
create policy "deliveries" on public.deliveries for all using (
  public.has_any_role(array['super_admin','management','ops']::app_role[])
  or (public.has_role('school_rep') and school_id = (select school_id from public.profiles where id = auth.uid()))
);
create policy "delivery items" on public.delivery_items for all using (public.has_any_role(array['super_admin','management','ops']::app_role[]));

-- catalogue: all staff read; ops/finance write
create policy "staff read products" on public.products for select using (public.is_staff());
create policy "write products" on public.products for all using (public.has_any_role(array['super_admin','management','ops']::app_role[]));
create policy "staff read packages" on public.breakfast_packages for select using (public.is_staff());
create policy "write packages" on public.breakfast_packages for all using (public.has_any_role(array['super_admin','management','ops']::app_role[]));
create policy "package items" on public.breakfast_package_items for all using (public.is_staff());
create policy "inventory" on public.inventory_transactions for all using (public.has_any_role(array['super_admin','management','ops','finance']::app_role[]));

-- finance: never visible to volunteers / volunteer coordinators / school reps
create policy "finance suppliers" on public.suppliers for all using (public.has_any_role(array['super_admin','management','finance','ops']::app_role[]));
create policy "finance supplier products" on public.supplier_products for all using (public.has_any_role(array['super_admin','management','finance','ops']::app_role[]));
create policy "finance pos" on public.purchase_orders for all using (public.has_any_role(array['super_admin','management','finance','ops']::app_role[]));
create policy "finance po items" on public.purchase_order_items for all using (public.has_any_role(array['super_admin','management','finance','ops']::app_role[]));
create policy "finance expenses" on public.expenses for all using (public.has_any_role(array['super_admin','management','finance']::app_role[]));
create policy "finance contributions" on public.contributions for all using (public.has_any_role(array['super_admin','management','finance']::app_role[]));

-- volunteers: coordinators manage; a volunteer sees only their own profile & assignments
create policy "vol read" on public.volunteers for select using (
  public.has_any_role(array['super_admin','management','volunteer_coord','ops']::app_role[])
  or id = (select volunteer_id from public.profiles where id = auth.uid())
);
create policy "vol write" on public.volunteers for all using (public.has_any_role(array['super_admin','volunteer_coord']::app_role[]));
create policy "activities" on public.volunteer_activities for all using (public.has_any_role(array['super_admin','management','volunteer_coord','ops']::app_role[]));
create policy "assignments" on public.volunteer_assignments for select using (
  public.has_any_role(array['super_admin','management','volunteer_coord','ops']::app_role[])
  or volunteer_id = (select volunteer_id from public.profiles where id = auth.uid())
);
create policy "assignments write" on public.volunteer_assignments for all using (public.has_any_role(array['super_admin','volunteer_coord']::app_role[]));

create policy "feedback" on public.feedback for all using (public.has_any_role(array['super_admin','management','ops']::app_role[]));

-- public forms: anyone may INSERT an enquiry (with consent); only staff may read
create policy "public submit enquiry" on public.enquiries for insert with check (consent_at is not null);
create policy "staff read enquiries" on public.enquiries for select using (public.is_staff());
create policy "staff update enquiries" on public.enquiries for update using (public.is_staff());

create policy "settings read" on public.settings for select using (public.is_staff());
create policy "settings write" on public.settings for all using (public.has_role('super_admin'));
create policy "audit read" on public.audit_logs for select using (public.has_any_role(array['super_admin','management']::app_role[]));

-- ------------------------------------------------- reporting view ----
-- Only school-confirmed deliveries count. A planned breakfast is never a delivered breakfast.
create view public.v_confirmed_deliveries with (security_invoker = true) as
  select * from public.deliveries
  where confirmed_at is not null and status in ('Delivered','Partially delivered');
