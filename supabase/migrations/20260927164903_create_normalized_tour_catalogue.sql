
create table if not exists public.tour_categories (
  code text primary key,
  label text not null unique
);

insert into public.tour_categories (code, label)
values
  ('domestic', 'Trong nước'),
  ('international', 'Quốc tế')
on conflict (code) do update set label = excluded.label;

create table if not exists public.tour_products (
  id uuid primary key,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  category_code text not null references public.tour_categories(code),
  region_slug text not null references public.regions(slug) on update cascade on delete restrict,
  theme text,
  duration_days smallint not null check (duration_days > 0),
  duration_nights smallint not null check (duration_nights >= 0),
  departure_text text,
  difficulty text check (difficulty is null or difficulty in ('de', 'vua', 'kho')),
  group_max smallint check (group_max is null or group_max > 0),
  group_label text,
  impact text,
  accommodation_notes text,
  transport_notes text,
  surcharge_policy text,
  cancellation_policy text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.tour_departure_months (
  tour_id uuid not null references public.tour_products(id) on delete cascade,
  month_number smallint not null check (month_number between 1 and 12),
  primary key (tour_id, month_number)
);

create table if not exists public.tour_highlights (
  tour_id uuid not null references public.tour_products(id) on delete cascade,
  item_order integer not null check (item_order > 0),
  text_value text not null check (length(btrim(text_value)) > 0),
  primary key (tour_id, item_order)
);

create table if not exists public.tour_destinations (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.tour_route_stops (
  tour_id uuid not null references public.tour_products(id) on delete cascade,
  stop_order integer not null check (stop_order > 0),
  destination_id uuid not null references public.tour_destinations(id) on delete restrict,
  public_label text,
  primary key (tour_id, stop_order)
);

create table if not exists public.tour_days (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tour_products(id) on delete cascade,
  day_number smallint not null check (day_number > 0),
  title text not null,
  overnight_destination_id uuid references public.tour_destinations(id) on delete restrict,
  accommodation_notes text,
  unique (tour_id, day_number)
);

create table if not exists public.tour_meal_types (
  code text primary key,
  label text not null unique
);

insert into public.tour_meal_types (code, label)
values
  ('breakfast', 'Bữa sáng'),
  ('lunch', 'Bữa trưa'),
  ('dinner', 'Bữa tối')
on conflict (code) do update set label = excluded.label;

create table if not exists public.tour_day_meals (
  day_id uuid not null references public.tour_days(id) on delete cascade,
  meal_type_code text not null references public.tour_meal_types(code) on delete restrict,
  primary key (day_id, meal_type_code)
);

create table if not exists public.tour_itinerary_items (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references public.tour_days(id) on delete cascade,
  item_order integer not null check (item_order > 0),
  start_time time,
  end_time time,
  time_label text,
  title text not null default '',
  description text not null default '',
  destination_id uuid references public.tour_destinations(id) on delete restrict,
  unique (day_id, item_order),
  check (start_time is null or end_time is null or end_time >= start_time)
);

create table if not exists public.tour_prices (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tour_products(id) on delete cascade,
  price_mode text not null check (price_mode in ('amount', 'contact')),
  amount_vnd bigint check (amount_vnd is null or amount_vnd >= 0),
  currency_code char(3) not null default 'VND',
  price_basis text not null default 'per_person' check (price_basis in ('per_person', 'per_group')),
  min_guests smallint check (min_guests is null or min_guests > 0),
  max_guests smallint check (max_guests is null or max_guests > 0),
  condition_text text not null default '',
  valid_from date,
  valid_until date,
  is_card_price boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  verified_at timestamptz,
  sort_order integer not null default 0,
  check (
    (price_mode = 'amount' and amount_vnd is not null)
    or (price_mode = 'contact' and amount_vnd is null)
  ),
  check (min_guests is null or max_guests is null or max_guests >= min_guests),
  check (valid_from is null or valid_until is null or valid_until >= valid_from)
);

create table if not exists public.tour_services (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tour_products(id) on delete cascade,
  service_type text not null check (service_type in ('included', 'excluded')),
  item_order integer not null check (item_order > 0),
  description text not null check (length(btrim(description)) > 0),
  unique (tour_id, service_type, item_order)
);

create table if not exists public.tour_child_price_rules (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tour_products(id) on delete cascade,
  rule_order integer not null check (rule_order > 0),
  min_age_years numeric(4,2) check (min_age_years is null or min_age_years >= 0),
  max_age_years numeric(4,2) check (max_age_years is null or max_age_years >= 0),
  pricing_method text not null check (pricing_method in ('free', 'percent_of_adult', 'fixed_amount', 'contact')),
  percentage_of_adult numeric(5,2) check (percentage_of_adult is null or percentage_of_adult between 0 and 100),
  amount_vnd bigint check (amount_vnd is null or amount_vnd >= 0),
  description text not null default '',
  unique (tour_id, rule_order),
  check (max_age_years is null or min_age_years is null or max_age_years >= min_age_years),
  check (
    (pricing_method = 'free' and percentage_of_adult is null and amount_vnd is null)
    or (pricing_method = 'percent_of_adult' and percentage_of_adult is not null and amount_vnd is null)
    or (pricing_method = 'fixed_amount' and percentage_of_adult is null and amount_vnd is not null)
    or (pricing_method = 'contact' and percentage_of_adult is null and amount_vnd is null)
  )
);

create table if not exists public.tour_child_pricing_notes (
  tour_id uuid primary key references public.tour_products(id) on delete cascade,
  policy_text text not null check (length(btrim(policy_text)) > 0)
);

create table if not exists public.tour_product_media (
  tour_id uuid not null references public.tour_products(id) on delete cascade,
  media_id uuid not null references public.media_assets(id) on delete restrict,
  role text not null check (role in ('cover', 'gallery', 'brochure')),
  sort_order integer not null default 0,
  caption text,
  alt_text text,
  primary key (tour_id, media_id)
);

create index if not exists tour_route_stops_destination_idx
  on public.tour_route_stops (destination_id);
create index if not exists tour_days_tour_idx
  on public.tour_days (tour_id, day_number);
create index if not exists tour_itinerary_items_day_idx
  on public.tour_itinerary_items (day_id, item_order);
create index if not exists tour_prices_tour_idx
  on public.tour_prices (tour_id, status, is_card_price, sort_order);
create index if not exists tour_services_tour_idx
  on public.tour_services (tour_id, service_type, item_order);
create index if not exists tour_child_rules_tour_idx
  on public.tour_child_price_rules (tour_id, rule_order);

alter table public.tour_categories enable row level security;
alter table public.tour_products enable row level security;
alter table public.tour_departure_months enable row level security;
alter table public.tour_highlights enable row level security;
alter table public.tour_destinations enable row level security;
alter table public.tour_route_stops enable row level security;
alter table public.tour_days enable row level security;
alter table public.tour_meal_types enable row level security;
alter table public.tour_day_meals enable row level security;
alter table public.tour_itinerary_items enable row level security;
alter table public.tour_prices enable row level security;
alter table public.tour_services enable row level security;
alter table public.tour_child_price_rules enable row level security;
alter table public.tour_child_pricing_notes enable row level security;
alter table public.tour_product_media enable row level security;

drop policy if exists tour_categories_public_read on public.tour_categories;
create policy tour_categories_public_read on public.tour_categories
  for select to anon, authenticated using (true);

drop policy if exists tour_products_public_read on public.tour_products;
create policy tour_products_public_read on public.tour_products
  for select to anon, authenticated using (status = 'published');

drop policy if exists tour_departure_months_public_read on public.tour_departure_months;
create policy tour_departure_months_public_read on public.tour_departure_months
  for select to anon, authenticated using (
    exists (
      select 1 from public.tour_products t
      where t.id = tour_departure_months.tour_id and t.status = 'published'
    )
  );

drop policy if exists tour_highlights_public_read on public.tour_highlights;
create policy tour_highlights_public_read on public.tour_highlights
  for select to anon, authenticated using (
    exists (
      select 1 from public.tour_products t
      where t.id = tour_highlights.tour_id and t.status = 'published'
    )
  );

drop policy if exists tour_route_stops_public_read on public.tour_route_stops;
create policy tour_route_stops_public_read on public.tour_route_stops
  for select to anon, authenticated using (
    exists (
      select 1 from public.tour_products t
      where t.id = tour_route_stops.tour_id and t.status = 'published'
    )
  );

drop policy if exists tour_destinations_public_read on public.tour_destinations;
create policy tour_destinations_public_read on public.tour_destinations
  for select to anon, authenticated using (
    exists (
      select 1
      from public.tour_route_stops rs
      join public.tour_products t on t.id = rs.tour_id
      where rs.destination_id = tour_destinations.id and t.status = 'published'
    )
    or exists (
      select 1
      from public.tour_itinerary_items ii
      join public.tour_days d on d.id = ii.day_id
      join public.tour_products t on t.id = d.tour_id
      where ii.destination_id = tour_destinations.id and t.status = 'published'
    )
  );

drop policy if exists tour_days_public_read on public.tour_days;
create policy tour_days_public_read on public.tour_days
  for select to anon, authenticated using (
    exists (
      select 1 from public.tour_products t
      where t.id = tour_days.tour_id and t.status = 'published'
    )
  );

drop policy if exists tour_meal_types_public_read on public.tour_meal_types;
create policy tour_meal_types_public_read on public.tour_meal_types
  for select to anon, authenticated using (true);

drop policy if exists tour_day_meals_public_read on public.tour_day_meals;
create policy tour_day_meals_public_read on public.tour_day_meals
  for select to anon, authenticated using (
    exists (
      select 1
      from public.tour_days d
      join public.tour_products t on t.id = d.tour_id
      where d.id = tour_day_meals.day_id and t.status = 'published'
    )
  );

drop policy if exists tour_itinerary_items_public_read on public.tour_itinerary_items;
create policy tour_itinerary_items_public_read on public.tour_itinerary_items
  for select to anon, authenticated using (
    exists (
      select 1
      from public.tour_days d
      join public.tour_products t on t.id = d.tour_id
      where d.id = tour_itinerary_items.day_id and t.status = 'published'
    )
  );

drop policy if exists tour_prices_public_read on public.tour_prices;
create policy tour_prices_public_read on public.tour_prices
  for select to anon, authenticated using (
    status = 'published'
    and exists (
      select 1 from public.tour_products t
      where t.id = tour_prices.tour_id and t.status = 'published'
    )
  );

drop policy if exists tour_services_public_read on public.tour_services;
create policy tour_services_public_read on public.tour_services
  for select to anon, authenticated using (
    exists (
      select 1 from public.tour_products t
      where t.id = tour_services.tour_id and t.status = 'published'
    )
  );

drop policy if exists tour_child_price_rules_public_read on public.tour_child_price_rules;
create policy tour_child_price_rules_public_read on public.tour_child_price_rules
  for select to anon, authenticated using (
    exists (
      select 1 from public.tour_products t
      where t.id = tour_child_price_rules.tour_id and t.status = 'published'
    )
  );

drop policy if exists tour_child_pricing_notes_public_read on public.tour_child_pricing_notes;
create policy tour_child_pricing_notes_public_read on public.tour_child_pricing_notes
  for select to anon, authenticated using (
    exists (
      select 1 from public.tour_products t
      where t.id = tour_child_pricing_notes.tour_id and t.status = 'published'
    )
  );

drop policy if exists tour_product_media_public_read on public.tour_product_media;
create policy tour_product_media_public_read on public.tour_product_media
  for select to anon, authenticated using (
    exists (
      select 1 from public.tour_products t
      where t.id = tour_product_media.tour_id and t.status = 'published'
    )
  );

grant select on
  public.tour_categories,
  public.tour_products,
  public.tour_departure_months,
  public.tour_highlights,
  public.tour_destinations,
  public.tour_route_stops,
  public.tour_days,
  public.tour_meal_types,
  public.tour_day_meals,
  public.tour_itinerary_items,
  public.tour_prices,
  public.tour_services,
  public.tour_child_price_rules,
  public.tour_child_pricing_notes,
  public.tour_product_media
to anon, authenticated;

create or replace view public.tour_public_cards
with (security_invoker = true)
as
select
  t.id,
  t.slug,
  t.title,
  t.summary,
  t.category_code,
  t.region_slug,
  t.theme,
  t.duration_days,
  t.duration_nights,
  t.departure_text,
  t.difficulty,
  t.group_max,
  t.group_label,
  t.impact,
  t.featured,
  t.sort_order,
  coalesce(
    (
      select jsonb_agg(
        jsonb_build_object(
          'order', rs.stop_order,
          'name', coalesce(rs.public_label, d.name)
        )
        order by rs.stop_order
      )
      from public.tour_route_stops rs
      join public.tour_destinations d on d.id = rs.destination_id
      where rs.tour_id = t.id
    ),
    '[]'::jsonb
  ) as route,
  coalesce(
    (
      select jsonb_agg(dm.month_number order by dm.month_number)
      from public.tour_departure_months dm
      where dm.tour_id = t.id
    ),
    '[]'::jsonb
  ) as departure_months,
  coalesce(
    (
      select jsonb_agg(h.text_value order by h.item_order)
      from public.tour_highlights h
      where h.tour_id = t.id
    ),
    '[]'::jsonb
  ) as highlights,
  p.id as card_price_id,
  coalesce(p.price_mode, 'contact') as price_mode,
  p.amount_vnd as card_price_vnd,
  case
    when p.price_mode = 'amount' and p.amount_vnd is not null
      then to_char(p.amount_vnd, 'FM999G999G999G999') || ' ₫'
    else 'Liên hệ'
  end as price_label
from public.tour_products t
left join lateral (
  select p.*
  from public.tour_prices p
  where p.tour_id = t.id
    and p.status = 'published'
    and p.is_card_price = true
  order by p.sort_order, p.id
  limit 1
) p on true
where t.status = 'published';

grant select on public.tour_public_cards to anon, authenticated;

create or replace view public.tour_public_details
with (security_invoker = true)
as
select
  c.*,
  t.accommodation_notes,
  t.transport_notes,
  t.surcharge_policy,
  t.cancellation_policy,
  coalesce(
    (
      select jsonb_agg(
        jsonb_build_object(
          'day_number', d.day_number,
          'title', d.title,
          'overnight_destination',
            (
              select od.name
              from public.tour_destinations od
              where od.id = d.overnight_destination_id
            ),
          'accommodation_notes', d.accommodation_notes,
          'meals',
            coalesce(
              (
                select jsonb_agg(mt.label order by mt.code)
                from public.tour_day_meals dm
                join public.tour_meal_types mt on mt.code = dm.meal_type_code
                where dm.day_id = d.id
              ),
              '[]'::jsonb
            ),
          'items',
            coalesce(
              (
                select jsonb_agg(
                  jsonb_build_object(
                    'order', i.item_order,
                    'start_time', i.start_time,
                    'end_time', i.end_time,
                    'time_label', i.time_label,
                    'title', i.title,
                    'description', i.description,
                    'destination',
                      (
                        select idest.name
                        from public.tour_destinations idest
                        where idest.id = i.destination_id
                      )
                  )
                  order by i.item_order
                )
                from public.tour_itinerary_items i
                where i.day_id = d.id
              ),
              '[]'::jsonb
            )
        )
        order by d.day_number
      )
      from public.tour_days d
      where d.tour_id = c.id
    ),
    '[]'::jsonb
  ) as itinerary,
  coalesce(
    (
      select jsonb_agg(s.description order by s.item_order)
      from public.tour_services s
      where s.tour_id = c.id and s.service_type = 'included'
    ),
    '[]'::jsonb
  ) as included_services,
  coalesce(
    (
      select jsonb_agg(s.description order by s.item_order)
      from public.tour_services s
      where s.tour_id = c.id and s.service_type = 'excluded'
    ),
    '[]'::jsonb
  ) as excluded_services,
  coalesce(
    (
      select jsonb_agg(
        jsonb_build_object(
          'order', r.rule_order,
          'min_age_years', r.min_age_years,
          'max_age_years', r.max_age_years,
          'pricing_method', r.pricing_method,
          'percentage_of_adult', r.percentage_of_adult,
          'amount_vnd', r.amount_vnd,
          'description', r.description
        )
        order by r.rule_order
      )
      from public.tour_child_price_rules r
      where r.tour_id = c.id
    ),
    '[]'::jsonb
  ) as child_price_rules,
  (
    select n.policy_text
    from public.tour_child_pricing_notes n
    where n.tour_id = c.id
  ) as child_pricing_note,
  coalesce(
    (
      select jsonb_agg(
        jsonb_build_object(
          'amount_vnd', p.amount_vnd,
          'price_mode', p.price_mode,
          'price_basis', p.price_basis,
          'min_guests', p.min_guests,
          'max_guests', p.max_guests,
          'condition_text', p.condition_text,
          'valid_from', p.valid_from,
          'valid_until', p.valid_until,
          'is_card_price', p.is_card_price
        )
        order by p.sort_order, p.id
      )
      from public.tour_prices p
      where p.tour_id = c.id and p.status = 'published'
    ),
    '[]'::jsonb
  ) as prices
from public.tour_public_cards c
join public.tour_products t on t.id = c.id;

grant select on public.tour_public_details to anon, authenticated;
;
