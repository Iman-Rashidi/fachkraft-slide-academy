-- ============================================================================
-- IHK Security Life Sim v73 — economy, energy, apartment, market,
-- IHK training centres and daily incident cards (DEV ONLY).
-- Run AFTER Supabase Auth exists (auth.users) and after schema_v2_2 /
-- schema_gamification. Fictional in-game euro only; internal ranks are
-- learning labels, not IHK titles/certificates.
-- Core progression is IHK training only:
--   Notwehr-Akademie §32, Gefahrenzentrum, Deeskalationszentrum,
--   Einsatzsimulation, Erste-Hilfe-Zentrum.
-- No weapon licence / Schießstand progression is stored here.
-- Bow/shooting mini-games are optional fun and award no core progress.
-- Clients may read catalogue + own rows only. Balance, energy, XP,
-- inventory and centre results are written by server/RPC/Edge Function
-- only (service_role), never directly by the browser.
-- ============================================================================

create table if not exists public.user_gamification_profile (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_gamification_profile
  add column if not exists balance_eur numeric(10,2) not null default 500.00
    check (balance_eur >= 0),
  add column if not exists energy_percent int not null default 100
    check (energy_percent between 0 and 100),
  add column if not exists equipped_uniform varchar(50) default 'UNIFORM_BASIC',
  add column if not exists onboarding_step int not null default 0
    check (onboarding_step between 0 and 3),
  add column if not exists apartment_position varchar(30) not null default 'door'
    check (apartment_position in ('bed','desk','wardrobe','fridge','door')),
  add column if not exists shift_income_eur numeric(10,2) not null default 0
    check (shift_income_eur >= 0);

create table if not exists public.life_market_items (
  id uuid primary key default gen_random_uuid(),
  item_code varchar(40) unique not null,
  category varchar(20) not null
    check (category in ('FOOD_DRINK','UNIFORM','GEAR')),
  name_de text not null,
  name_fa text not null,
  price_eur numeric(8,2) not null check (price_eur >= 0),
  energy_restore int not null default 0 check (energy_restore between 0 and 100),
  required_rank_level int not null default 1 check (required_rank_level >= 1),
  icon_name varchar(40) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.life_market_items(id) on delete restrict,
  quantity int not null default 1 check (quantity >= 0),
  equipped boolean not null default false,
  acquired_at timestamptz not null default now(),
  unique (user_id, item_id)
);

create table if not exists public.life_training_centres (
  id uuid primary key default gen_random_uuid(),
  centre_code varchar(40) unique not null check (centre_code in (
    'NOTWEHR_32','GEFAHREN','DEESKALATION','EINSATZ','ERSTE_HILFE')),
  name_de text not null,
  name_fa text not null,
  domain_code varchar(30) not null,
  scenario_count int not null default 3 check (scenario_count > 0),
  pass_min_correct int not null default 2 check (pass_min_correct > 0),
  review_status text not null default 'NEEDS_REVIEW'
    check (review_status in ('NEEDS_REVIEW','REVIEWED')),
  created_at timestamptz not null default now()
);

create table if not exists public.user_centre_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  centre_id uuid not null references public.life_training_centres(id) on delete cascade,
  best_correct int not null default 0 check (best_correct >= 0),
  passed boolean not null default false,
  attempts int not null default 0 check (attempts >= 0),
  last_attempt_at timestamptz,
  primary key (user_id, centre_id)
);

create table if not exists public.life_incident_cards (
  id uuid primary key default gen_random_uuid(),
  card_code varchar(40) unique not null,
  title_de text not null,
  title_fa text not null,
  domain_code varchar(30) not null,
  reward_eur numeric(8,2) not null default 300 check (reward_eur >= 0),
  review_status text not null default 'NEEDS_REVIEW'
    check (review_status in ('NEEDS_REVIEW','REVIEWED')),
  created_at timestamptz not null default now()
);

create table if not exists public.user_incident_results (
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id uuid not null references public.life_incident_cards(id) on delete cascade,
  berlin_day date not null,
  correct boolean not null,
  reward_eur numeric(8,2) not null default 0 check (reward_eur >= 0),
  created_at timestamptz not null default now(),
  primary key (user_id, card_id, berlin_day)
);

insert into public.life_market_items
  (item_code, category, name_de, name_fa, price_eur, energy_restore,
   required_rank_level, icon_name)
values
  ('COFFEE_ESPRESSO','FOOD_DRINK','Starker Espresso','قهوه اسپرسو (افزایش انرژی)',3.50,20,1,'☕'),
  ('SANDWICH_LUNCH','FOOD_DRINK','Frisches Sandwich','ساندویچ کامل شیفت',7.00,40,1,'🥪'),
  ('RADIO_BASIC','GEAR','Betriebsfunkgerät','بی‌سیم سازمانی پایه',85.00,0,1,'📻'),
  ('FLASHLIGHT_PRO','GEAR','Taktische LED-Lampe','چراغ‌قوه حرفه‌ای شب',45.00,0,2,'🔦'),
  ('UNIFORM_GUARD','UNIFORM','Einsatzjacke Schutz & Sicherheit','کاپشن و یونیفرم رسمی حراست',120.00,0,2,'🧥'),
  ('FIRST_AID_SET','GEAR','Erste-Hilfe-Set','کیف کمک‌های اولیه',45.00,0,1,'⛑️')
on conflict (item_code) do nothing;

insert into public.life_training_centres
  (centre_code, name_de, name_fa, domain_code)
values
  ('NOTWEHR_32','Notwehr-Akademie §32 StGB','آکادمی دفاع مشروع §32','recht'),
  ('GEFAHREN','Gefahrenzentrum','مرکز خطر و ایمنی','verhalten'),
  ('DEESKALATION','Deeskalationszentrum','مرکز تنش‌زدایی','verhalten'),
  ('EINSATZ','Einsatzsimulation','شبیه‌سازی عملیات امنیتی','recht'),
  ('ERSTE_HILFE','Erste-Hilfe-Zentrum','مرکز کمک‌های اولیه','verhalten')
on conflict (centre_code) do nothing;

insert into public.life_incident_cards
  (card_code, title_de, title_fa, domain_code)
values
  ('BLOCKED_EXIT','Ein Auto blockiert den Notausgang','ماشین جلوی در اضطراری','verhalten'),
  ('ANGRY_CUSTOMER','Ein Kunde ist im Supermarkt wütend','مشتری عصبانی در فروشگاه','kunde'),
  ('LOST_CHILD','Ein Kind ist im Einkaufszentrum verloren','کودک گم‌شده در مرکز خرید','verhalten'),
  ('BACKPACK_SUSPECT','Verdacht: Ware im Rucksack','ظن سرقت در کوله‌پشتی','recht'),
  ('DRUNK_ENTRANCE','Betrunkener schreit am Eingang','فرد مست در ورودی','verhalten'),
  ('FIRE_ALARM','Feueralarm, Rauch im Treppenhaus','آژیر آتش و دود در راه‌پله','verhalten')
on conflict (card_code) do nothing;

alter table public.user_gamification_profile enable row level security;
alter table public.life_market_items enable row level security;
alter table public.user_inventory enable row level security;
alter table public.life_training_centres enable row level security;
alter table public.user_centre_progress enable row level security;
alter table public.life_incident_cards enable row level security;
alter table public.user_incident_results enable row level security;

grant select on public.life_market_items to authenticated;
grant select on public.life_training_centres to authenticated;
grant select on public.life_incident_cards to authenticated;
grant select on public.user_gamification_profile to authenticated;
grant select on public.user_inventory to authenticated;
grant select on public.user_centre_progress to authenticated;
grant select on public.user_incident_results to authenticated;
-- No insert/update/delete grants for authenticated: server/RPC only.

drop policy if exists "read_own_life_profile" on public.user_gamification_profile;
create policy "read_own_life_profile"
  on public.user_gamification_profile for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "read_market_items" on public.life_market_items;
create policy "read_market_items"
  on public.life_market_items for select to authenticated using (true);

drop policy if exists "read_own_inventory" on public.user_inventory;
create policy "read_own_inventory"
  on public.user_inventory for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "read_training_centres" on public.life_training_centres;
create policy "read_training_centres"
  on public.life_training_centres for select to authenticated using (true);

drop policy if exists "read_own_centre_progress" on public.user_centre_progress;
create policy "read_own_centre_progress"
  on public.user_centre_progress for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "read_incident_cards" on public.life_incident_cards;
create policy "read_incident_cards"
  on public.life_incident_cards for select to authenticated using (true);

drop policy if exists "read_own_incident_results" on public.user_incident_results;
create policy "read_own_incident_results"
  on public.user_incident_results for select to authenticated
  using (auth.uid() = user_id);
