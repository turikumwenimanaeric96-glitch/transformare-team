-- Transformare Team initial schema. Run ONCE in a new, empty Supabase project.
-- This is a starter schema; review policies and test in a non-production project first.
create extension if not exists pgcrypto;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null default '',
 email text not null,
 phone text,
 country text,
 role text not null default 'member' check (role in ('member','admin','super_admin')),
 status text not null default 'pending' check (status in ('pending','active','suspended','rejected')),
 referral_code text unique,
 referred_by uuid references public.profiles(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table public.packages (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 price_usd numeric(12,2) not null check(price_usd>=0),
 is_active boolean not null default true,
 sort_order int not null default 0,
 created_at timestamptz not null default now()
);

create table public.member_packages (
 id uuid primary key default gen_random_uuid(),
 member_id uuid not null references public.profiles(id),
 package_id uuid not null references public.packages(id),
 status text not null default 'pending' check(status in ('pending','active','cancelled')),
 purchased_at timestamptz,
 created_at timestamptz not null default now()
);

create table public.payment_instructions (
 id uuid primary key default gen_random_uuid(),
 method text not null,
 display_name text not null,
 instructions text not null,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);

create table public.payment_requests (
 id uuid primary key default gen_random_uuid(),
 member_id uuid not null references public.profiles(id),
 package_id uuid not null references public.packages(id),
 amount numeric(12,2) not null check(amount>=0),
 method text not null,
 reference_text text,
 proof_url text,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 reviewed_by uuid references public.profiles(id),
 reviewed_at timestamptz,
 created_at timestamptz not null default now()
);

create table public.courses (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text,
 category text,
 is_published boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.lessons (
 id uuid primary key default gen_random_uuid(),
 course_id uuid not null references public.courses(id) on delete cascade,
 title text not null,
 content text,
 sort_order int not null default 0,
 is_published boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.lesson_progress (
 id uuid primary key default gen_random_uuid(),
 member_id uuid not null references public.profiles(id) on delete cascade,
 lesson_id uuid not null references public.lessons(id) on delete cascade,
 completed_at timestamptz,
 unique(member_id,lesson_id)
);
create table public.announcements (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 body text not null,
 is_published boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.events (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text,
 starts_at timestamptz,
 location text,
 is_published boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.event_registrations (
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.events(id) on delete cascade,
 member_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(event_id,member_id)
);
create table public.certificates (
 id uuid primary key default gen_random_uuid(),
 member_id uuid not null references public.profiles(id) on delete cascade,
 course_id uuid references public.courses(id),
 certificate_code text not null unique,
 issued_at timestamptz not null default now()
);

insert into public.packages(name,price_usd,sort_order) values
 ('Free',0,1),('Bronze',30,2),('Silver VIP',50,3),('Golden',100,4),
 ('Platinum',250,5),('Diamond',500,6),('Diamond Star',1500,7);

create or replace function public.make_referral_code() returns text
language sql volatile as $$ select upper(substr(encode(gen_random_bytes(8),'hex'),1,10)); $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path=public
as $$
declare v_code text;
begin
 v_code := public.make_referral_code();
 insert into public.profiles(id,full_name,email,phone,country,referral_code)
 values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),new.email,
        new.raw_user_meta_data->>'phone',new.raw_user_meta_data->>'country',v_code);
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','super_admin')); $$;

alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.member_packages enable row level security;
alter table public.payment_instructions enable row level security;
alter table public.payment_requests enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.announcements enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.certificates enable row level security;

-- Least-privilege grants
grant usage on schema public to anon, authenticated;
grant select on public.packages, public.courses, public.lessons, public.announcements, public.events to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert on public.member_packages, public.payment_requests, public.lesson_progress, public.event_registrations to authenticated;
grant select on public.payment_instructions, public.certificates to authenticated;
grant all on public.profiles, public.packages, public.member_packages, public.payment_instructions, public.payment_requests, public.courses, public.lessons, public.lesson_progress, public.announcements, public.events, public.event_registrations, public.certificates to service_role;

create policy "profile read self or admin" on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
create policy "profile update own basic fields" on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid() and role='member');
create policy "packages public read" on public.packages for select using(is_active or public.is_admin());
create policy "packages admin manage" on public.packages for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "member packages own or admin" on public.member_packages for select to authenticated using(member_id=auth.uid() or public.is_admin());
create policy "member package request own" on public.member_packages for insert to authenticated with check(member_id=auth.uid());
create policy "payment instructions active read" on public.payment_instructions for select to authenticated using(is_active or public.is_admin());
create policy "payment requests own or admin read" on public.payment_requests for select to authenticated using(member_id=auth.uid() or public.is_admin());
create policy "payment requests own insert" on public.payment_requests for insert to authenticated with check(member_id=auth.uid() and status='pending');
create policy "courses published read" on public.courses for select using(is_published or public.is_admin());
create policy "lessons published read" on public.lessons for select using(is_published or public.is_admin());
create policy "lesson progress own" on public.lesson_progress for all to authenticated using(member_id=auth.uid() or public.is_admin()) with check(member_id=auth.uid() or public.is_admin());
create policy "announcements published read" on public.announcements for select using(is_published or public.is_admin());
create policy "events published read" on public.events for select using(is_published or public.is_admin());
create policy "event registrations own" on public.event_registrations for all to authenticated using(member_id=auth.uid() or public.is_admin()) with check(member_id=auth.uid() or public.is_admin());
create policy "certificates own or admin" on public.certificates for select to authenticated using(member_id=auth.uid() or public.is_admin());

-- Admins can inspect members and payment requests. Sensitive status/role/payment approval
-- changes are intentionally not exposed in this starter UI. Use a reviewed server-side
-- function or trusted backend before enabling these actions.
