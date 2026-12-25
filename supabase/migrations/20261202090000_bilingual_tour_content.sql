-- Phase 4: English text beside every public Vietnamese text field, themes and
-- category lookups, richer public views, and atomic admin save/delete functions.
-- Vietnamese stays the required source; English falls back to Vietnamese when null.

-- 1. English columns ---------------------------------------------------------
alter table public.tour_products
  add column if not exists title_en text,
  add column if not exists summary_en text,
  add column if not exists departure_text_en text,
  add column if not exists group_label_en text,
  add column if not exists impact_en text,
  add column if not exists accommodation_notes_en text,
  add column if not exists transport_notes_en text,
  add column if not exists surcharge_policy_en text,
  add column if not exists cancellation_policy_en text;

alter table public.tour_prices add column if not exists condition_text_en text;
alter table public.tour_child_price_rules add column if not exists description_en text;
alter table public.tour_child_pricing_notes add column if not exists policy_text_en text;

alter table public.tour_days
  add column if not exists title_en text,
  add column if not exists accommodation_notes_en text;

alter table public.tour_itinerary_items
  add column if not exists title_en text,
  add column if not exists description_en text,
  add column if not exists time_label_en text;

alter table public.tour_highlights add column if not exists text_value_en text;
alter table public.tour_services add column if not exists description_en text;
alter table public.tour_route_stops add column if not exists public_label_en text;
alter table public.tour_destinations add column if not exists name_en text;

alter table public.regions
  add column if not exists name_en text,
  add column if not exists characterisation_en text;

alter table public.tour_images add column if not exists alt_en text;
alter table public.tour_categories add column if not exists label_en text;
alter table public.tour_meal_types add column if not exists label_en text;

-- 2. Lookup tables -----------------------------------------------------------
alter table public.tour_categories
  add column if not exists sort_order integer not null default 0;

insert into public.tour_categories (code, label, label_en, sort_order)
values
  ('domestic', 'Trong nước', 'Domestic', 1),
  ('international', 'Quốc tế', 'International', 2),
  ('cruise', 'Du thuyền', 'Cruises', 3),
  ('students', 'Học sinh – sinh viên', 'Students', 4),
  ('veterans', 'Cựu chiến binh', 'Veterans', 5)
on conflict (code) do nothing;

update public.tour_categories set label_en = 'Domestic', sort_order = 1
  where code = 'domestic' and label_en is null;
update public.tour_categories set label_en = 'International', sort_order = 2
  where code = 'international' and label_en is null;

update public.tour_meal_types set label_en = 'Breakfast' where code = 'breakfast' and label_en is null;
update public.tour_meal_types set label_en = 'Lunch' where code = 'lunch' and label_en is null;
update public.tour_meal_types set label_en = 'Dinner' where code = 'dinner' and label_en is null;

create table if not exists public.tour_themes (
  code text primary key,
  label text not null,
  label_en text,
  sort_order integer not null default 0
);

insert into public.tour_themes (code, label, label_en, sort_order)
values
  ('thien-nhien', 'Thiên nhiên', 'Nature', 1),
  ('van-hoa', 'Văn hóa', 'Culture', 2),
  ('phieu-luu', 'Phiêu lưu', 'Adventure', 3),
  ('trekking', 'Trekking', 'Trekking', 4),
  ('bien-dao', 'Biển đảo', 'Sea & islands', 5),
  ('am-thuc', 'Ẩm thực', 'Food', 6)
on conflict (code) do nothing;

alter table public.tour_themes enable row level security;

grant select on public.tour_themes to anon, authenticated;
grant insert, update, delete on public.tour_themes to authenticated;

drop policy if exists tour_themes_public_read on public.tour_themes;
create policy tour_themes_public_read on public.tour_themes
  for select to anon, authenticated using (true);

drop policy if exists tour_themes_admin_all on public.tour_themes;
create policy tour_themes_admin_all on public.tour_themes
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.tour_products'::regclass
      and conname = 'tour_products_theme_fkey'
  ) then
    alter table public.tour_products
      add constraint tour_products_theme_fkey
      foreign key (theme) references public.tour_themes(code) on update cascade;
  end if;
end
$$;

create index if not exists tour_products_theme_idx on public.tour_products (theme);

-- 3. Public views ------------------------------------------------------------
-- tour_public_details selects c.*, so it must be dropped before the card view
-- gains columns, then recreated with the same grants.
drop view if exists public.tour_public_details;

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
          'name', coalesce(rs.public_label, d.name),
          'name_en',
            case when rs.public_label is not null then rs.public_label_en else d.name_en end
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
  end as price_label,
  -- English additions (appended; existing columns keep their order).
  t.title_en,
  t.summary_en,
  t.departure_text_en,
  t.group_label_en,
  t.impact_en,
  -- Parallel to "highlights": same order, null where no English text exists.
  coalesce(
    (
      select jsonb_agg(h.text_value_en order by h.item_order)
      from public.tour_highlights h
      where h.tour_id = t.id
    ),
    '[]'::jsonb
  ) as highlights_en,
  cat.label as category_label,
  cat.label_en as category_label_en,
  th.label as theme_label,
  th.label_en as theme_label_en
from public.tour_products t
left join public.tour_categories cat on cat.code = t.category_code
left join public.tour_themes th on th.code = t.theme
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

create view public.tour_public_details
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
          'title_en', d.title_en,
          'overnight_destination',
            (
              select od.name
              from public.tour_destinations od
              where od.id = d.overnight_destination_id
            ),
          'overnight_destination_en',
            (
              select od.name_en
              from public.tour_destinations od
              where od.id = d.overnight_destination_id
            ),
          'accommodation_notes', d.accommodation_notes,
          'accommodation_notes_en', d.accommodation_notes_en,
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
          -- Parallel to "meals": same order, null where no English label exists.
          'meals_en',
            coalesce(
              (
                select jsonb_agg(mt.label_en order by mt.code)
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
                    'time_label_en', i.time_label_en,
                    'title', i.title,
                    'title_en', i.title_en,
                    'description', i.description,
                    'description_en', i.description_en,
                    'destination',
                      (
                        select idest.name
                        from public.tour_destinations idest
                        where idest.id = i.destination_id
                      ),
                    'destination_en',
                      (
                        select idest.name_en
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
          'description', r.description,
          'description_en', r.description_en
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
          'condition_text_en', p.condition_text_en,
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
  ) as prices,
  -- English additions (appended; existing columns keep their order).
  t.accommodation_notes_en,
  t.transport_notes_en,
  t.surcharge_policy_en,
  t.cancellation_policy_en,
  -- Parallel to "included_services" / "excluded_services".
  coalesce(
    (
      select jsonb_agg(s.description_en order by s.item_order)
      from public.tour_services s
      where s.tour_id = c.id and s.service_type = 'included'
    ),
    '[]'::jsonb
  ) as included_services_en,
  coalesce(
    (
      select jsonb_agg(s.description_en order by s.item_order)
      from public.tour_services s
      where s.tour_id = c.id and s.service_type = 'excluded'
    ),
    '[]'::jsonb
  ) as excluded_services_en,
  (
    select n.policy_text_en
    from public.tour_child_pricing_notes n
    where n.tour_id = c.id
  ) as child_pricing_note_en
from public.tour_public_cards c
join public.tour_products t on t.id = c.id;

grant select on public.tour_public_details to anon, authenticated;

-- 4. Atomic save / delete ----------------------------------------------------
-- admin_save_tour(payload jsonb) returns the tour id. Payload shape:
-- {
--   "tour": {id?, slug, title, title_en, summary(_en), category_code, region_slug, theme,
--            duration_days, duration_nights, departure_text(_en), difficulty, group_max,
--            group_label(_en), impact(_en), accommodation_notes(_en), transport_notes(_en),
--            surcharge_policy(_en), cancellation_policy(_en), featured, sort_order, status,
--            published_at, last_reviewed_at},
--   "prices": [{price_mode, amount_vnd, currency_code, price_basis, min_guests, max_guests,
--               condition_text(_en), valid_from, valid_until, is_card_price, status,
--               verified_at, sort_order?}],
--   "child_price_rules": [{min_age_years, max_age_years, pricing_method, percentage_of_adult,
--               amount_vnd, description(_en)}],
--   "child_pricing_note": {policy_text, policy_text_en} | null,
--   "highlights": [{text_value, text_value_en}]   (plain strings also accepted),
--   "services": [{service_type: "included"|"excluded", description, description_en}],
--   "departure_months": [int],
--   "route_stops": [{destination_id, public_label, public_label_en}],
--   "days": [{day_number, title, title_en, overnight_destination_id,
--             accommodation_notes(_en), meals: [meal_type_code],
--             items: [{start_time, end_time, time_label(_en), title(_en),
--                      description(_en), destination_id}]}],
--   "images": [{path, sort, alt, alt_en, is_cover}]
-- }
-- "tour" is required; the tour row is upserted by id (inserted when id is absent,
-- keys omitted on an existing tour keep their value). Every other collection key
-- that is present replaces the tour's rows (order columns come from array index);
-- an omitted key leaves that collection untouched.
create or replace function public.admin_save_tour(payload jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  t jsonb;
  v_id uuid;
  v_exists boolean;
  merged jsonb;
  r public.tour_products;
  e jsonb;
  d jsonb;
  m text;
  v_day_id uuid;
  ord integer;
  ord2 integer;
  n_included integer := 0;
  n_excluded integer := 0;
  v_order integer;
begin
  if not public.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;

  t := payload -> 'tour';
  if t is null or jsonb_typeof(t) <> 'object' then
    raise exception 'payload.tour is required';
  end if;

  -- Validation before any write.
  if payload ? 'images' and jsonb_typeof(payload -> 'images') = 'array' then
    if (select count(*) from jsonb_array_elements(payload -> 'images') x
        where coalesce((x ->> 'is_cover')::boolean, false)) > 1 then
      raise exception 'at most one image may be the cover';
    end if;
  end if;
  if payload ? 'prices' and jsonb_typeof(payload -> 'prices') = 'array' then
    if (select count(*) from jsonb_array_elements(payload -> 'prices') x
        where coalesce((x ->> 'is_card_price')::boolean, false)) > 1 then
      raise exception 'at most one price may be the card price';
    end if;
  end if;
  if payload ? 'days' and jsonb_typeof(payload -> 'days') = 'array' then
    if (select count(*) - count(distinct x ->> 'day_number')
        from jsonb_array_elements(payload -> 'days') x) > 0 then
      raise exception 'day_number values must be unique';
    end if;
  end if;

  -- Tour row.
  v_id := nullif(t ->> 'id', '')::uuid;
  if v_id is not null then
    select exists (select 1 from public.tour_products where id = v_id) into v_exists;
  else
    v_exists := false;
  end if;

  if v_exists then
    select to_jsonb(p) || (t - 'id' - 'created_at' - 'updated_at')
      into merged
      from public.tour_products p where p.id = v_id;
  else
    v_id := coalesce(v_id, gen_random_uuid());
    merged := jsonb_build_object(
      'summary', '', 'featured', false, 'sort_order', 0, 'status', 'draft'
    ) || (t - 'id' - 'created_at' - 'updated_at');
  end if;
  merged := merged || jsonb_build_object('id', v_id);
  if merged -> 'summary' = 'null'::jsonb then merged := merged || '{"summary": ""}'; end if;
  if merged -> 'featured' = 'null'::jsonb then merged := merged || '{"featured": false}'; end if;
  if merged -> 'sort_order' = 'null'::jsonb then merged := merged || '{"sort_order": 0}'; end if;
  if merged -> 'status' = 'null'::jsonb then merged := merged || '{"status": "draft"}'; end if;

  r := jsonb_populate_record(null::public.tour_products, merged);
  if r.status = 'published' and r.published_at is null then
    r.published_at := now();
  end if;

  if v_exists then
    update public.tour_products set
      slug = r.slug, title = r.title, title_en = r.title_en,
      summary = r.summary, summary_en = r.summary_en,
      category_code = r.category_code, region_slug = r.region_slug, theme = r.theme,
      duration_days = r.duration_days, duration_nights = r.duration_nights,
      departure_text = r.departure_text, departure_text_en = r.departure_text_en,
      difficulty = r.difficulty, group_max = r.group_max,
      group_label = r.group_label, group_label_en = r.group_label_en,
      impact = r.impact, impact_en = r.impact_en,
      accommodation_notes = r.accommodation_notes, accommodation_notes_en = r.accommodation_notes_en,
      transport_notes = r.transport_notes, transport_notes_en = r.transport_notes_en,
      surcharge_policy = r.surcharge_policy, surcharge_policy_en = r.surcharge_policy_en,
      cancellation_policy = r.cancellation_policy, cancellation_policy_en = r.cancellation_policy_en,
      featured = r.featured, sort_order = r.sort_order, status = r.status,
      published_at = r.published_at, last_reviewed_at = r.last_reviewed_at,
      updated_at = timezone('utc', now())
    where id = v_id;
  else
    insert into public.tour_products (
      id, slug, title, title_en, summary, summary_en, category_code, region_slug, theme,
      duration_days, duration_nights, departure_text, departure_text_en, difficulty,
      group_max, group_label, group_label_en, impact, impact_en,
      accommodation_notes, accommodation_notes_en, transport_notes, transport_notes_en,
      surcharge_policy, surcharge_policy_en, cancellation_policy, cancellation_policy_en,
      featured, sort_order, status, published_at, last_reviewed_at
    ) values (
      v_id, r.slug, r.title, r.title_en, r.summary, r.summary_en, r.category_code, r.region_slug, r.theme,
      r.duration_days, r.duration_nights, r.departure_text, r.departure_text_en, r.difficulty,
      r.group_max, r.group_label, r.group_label_en, r.impact, r.impact_en,
      r.accommodation_notes, r.accommodation_notes_en, r.transport_notes, r.transport_notes_en,
      r.surcharge_policy, r.surcharge_policy_en, r.cancellation_policy, r.cancellation_policy_en,
      r.featured, r.sort_order, r.status, r.published_at, r.last_reviewed_at
    );
  end if;

  -- Prices.
  if payload ? 'prices' then
    delete from public.tour_prices where tour_id = v_id;
    if jsonb_typeof(payload -> 'prices') = 'array' then
      for e, ord in select value, ordinality from jsonb_array_elements(payload -> 'prices') with ordinality loop
        insert into public.tour_prices (
          tour_id, price_mode, amount_vnd, currency_code, price_basis, min_guests, max_guests,
          condition_text, condition_text_en, valid_from, valid_until, is_card_price,
          status, verified_at, sort_order
        ) values (
          v_id, e ->> 'price_mode', (e ->> 'amount_vnd')::bigint,
          coalesce(e ->> 'currency_code', 'VND'), coalesce(e ->> 'price_basis', 'per_person'),
          (e ->> 'min_guests')::smallint, (e ->> 'max_guests')::smallint,
          coalesce(e ->> 'condition_text', ''), e ->> 'condition_text_en',
          (e ->> 'valid_from')::date, (e ->> 'valid_until')::date,
          coalesce((e ->> 'is_card_price')::boolean, false),
          coalesce(e ->> 'status', 'draft'), (e ->> 'verified_at')::timestamptz,
          coalesce((e ->> 'sort_order')::integer, ord)
        );
      end loop;
    end if;
  end if;

  -- Child price rules.
  if payload ? 'child_price_rules' then
    delete from public.tour_child_price_rules where tour_id = v_id;
    if jsonb_typeof(payload -> 'child_price_rules') = 'array' then
      for e, ord in select value, ordinality from jsonb_array_elements(payload -> 'child_price_rules') with ordinality loop
        insert into public.tour_child_price_rules (
          tour_id, rule_order, min_age_years, max_age_years, pricing_method,
          percentage_of_adult, amount_vnd, description, description_en
        ) values (
          v_id, ord, (e ->> 'min_age_years')::numeric, (e ->> 'max_age_years')::numeric,
          e ->> 'pricing_method', (e ->> 'percentage_of_adult')::numeric,
          (e ->> 'amount_vnd')::bigint, coalesce(e ->> 'description', ''), e ->> 'description_en'
        );
      end loop;
    end if;
  end if;

  -- Child pricing note.
  if payload ? 'child_pricing_note' then
    delete from public.tour_child_pricing_notes where tour_id = v_id;
    e := payload -> 'child_pricing_note';
    if jsonb_typeof(e) = 'object' and length(btrim(coalesce(e ->> 'policy_text', ''))) > 0 then
      insert into public.tour_child_pricing_notes (tour_id, policy_text, policy_text_en)
      values (v_id, e ->> 'policy_text', e ->> 'policy_text_en');
    end if;
  end if;

  -- Highlights.
  if payload ? 'highlights' then
    delete from public.tour_highlights where tour_id = v_id;
    if jsonb_typeof(payload -> 'highlights') = 'array' then
      for e, ord in select value, ordinality from jsonb_array_elements(payload -> 'highlights') with ordinality loop
        insert into public.tour_highlights (tour_id, item_order, text_value, text_value_en)
        values (
          v_id, ord,
          case when jsonb_typeof(e) = 'string' then e #>> '{}' else e ->> 'text_value' end,
          case when jsonb_typeof(e) = 'string' then null else e ->> 'text_value_en' end
        );
      end loop;
    end if;
  end if;

  -- Services (item_order counts per service_type).
  if payload ? 'services' then
    delete from public.tour_services where tour_id = v_id;
    if jsonb_typeof(payload -> 'services') = 'array' then
      for e in select value from jsonb_array_elements(payload -> 'services') loop
        if e ->> 'service_type' = 'included' then
          n_included := n_included + 1; v_order := n_included;
        else
          n_excluded := n_excluded + 1; v_order := n_excluded;
        end if;
        insert into public.tour_services (tour_id, service_type, item_order, description, description_en)
        values (v_id, e ->> 'service_type', v_order, e ->> 'description', e ->> 'description_en');
      end loop;
    end if;
  end if;

  -- Departure months.
  if payload ? 'departure_months' then
    delete from public.tour_departure_months where tour_id = v_id;
    if jsonb_typeof(payload -> 'departure_months') = 'array' then
      insert into public.tour_departure_months (tour_id, month_number)
      select distinct v_id, (x #>> '{}')::smallint
      from jsonb_array_elements(payload -> 'departure_months') x;
    end if;
  end if;

  -- Route stops.
  if payload ? 'route_stops' then
    delete from public.tour_route_stops where tour_id = v_id;
    if jsonb_typeof(payload -> 'route_stops') = 'array' then
      for e, ord in select value, ordinality from jsonb_array_elements(payload -> 'route_stops') with ordinality loop
        insert into public.tour_route_stops (tour_id, stop_order, destination_id, public_label, public_label_en)
        values (
          v_id, ord, (e ->> 'destination_id')::uuid,
          nullif(e ->> 'public_label', ''), e ->> 'public_label_en'
        );
      end loop;
    end if;
  end if;

  -- Days, meals and itinerary items (deleting days cascades to both).
  if payload ? 'days' then
    delete from public.tour_days where tour_id = v_id;
    if jsonb_typeof(payload -> 'days') = 'array' then
      for d in select value from jsonb_array_elements(payload -> 'days') loop
        insert into public.tour_days (
          tour_id, day_number, title, title_en, overnight_destination_id,
          accommodation_notes, accommodation_notes_en
        ) values (
          v_id, (d ->> 'day_number')::smallint, d ->> 'title', d ->> 'title_en',
          (d ->> 'overnight_destination_id')::uuid,
          d ->> 'accommodation_notes', d ->> 'accommodation_notes_en'
        ) returning id into v_day_id;

        if jsonb_typeof(d -> 'meals') = 'array' then
          for m in select distinct x #>> '{}' from jsonb_array_elements(d -> 'meals') x loop
            insert into public.tour_day_meals (day_id, meal_type_code) values (v_day_id, m);
          end loop;
        end if;

        if jsonb_typeof(d -> 'items') = 'array' then
          for e, ord2 in select value, ordinality from jsonb_array_elements(d -> 'items') with ordinality loop
            insert into public.tour_itinerary_items (
              day_id, item_order, start_time, end_time, time_label, time_label_en,
              title, title_en, description, description_en, destination_id
            ) values (
              v_day_id, ord2, nullif(e ->> 'start_time', '')::time, nullif(e ->> 'end_time', '')::time,
              e ->> 'time_label', e ->> 'time_label_en',
              coalesce(e ->> 'title', ''), e ->> 'title_en',
              coalesce(e ->> 'description', ''), e ->> 'description_en',
              (e ->> 'destination_id')::uuid
            );
          end loop;
        end if;
      end loop;
    end if;
  end if;

  -- Images.
  if payload ? 'images' then
    delete from public.tour_images where tour_id = v_id;
    if jsonb_typeof(payload -> 'images') = 'array' then
      for e, ord in select value, ordinality from jsonb_array_elements(payload -> 'images') with ordinality loop
        insert into public.tour_images (tour_id, path, sort, alt, alt_en, is_cover)
        values (
          v_id, e ->> 'path', coalesce((e ->> 'sort')::integer, ord - 1),
          e ->> 'alt', e ->> 'alt_en', coalesce((e ->> 'is_cover')::boolean, false)
        );
      end loop;
    end if;
  end if;

  return v_id;
end;
$$;

create or replace function public.admin_delete_tour(tour_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_status text;
begin
  if not public.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;

  select status into v_status from public.tour_products where id = tour_id;
  if not found then
    raise exception 'tour not found';
  end if;
  if v_status not in ('draft', 'archived') then
    raise exception 'only draft or archived tours can be deleted (status is %)', v_status;
  end if;

  delete from public.tour_products where id = tour_id;
end;
$$;

revoke all on function public.admin_save_tour(jsonb) from public, anon;
revoke all on function public.admin_delete_tour(uuid) from public, anon;
grant execute on function public.admin_save_tour(jsonb) to authenticated;
grant execute on function public.admin_delete_tour(uuid) to authenticated;
