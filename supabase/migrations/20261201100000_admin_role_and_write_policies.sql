-- Admins are identified by the server-managed app_metadata role claim.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Preserve anonymous published-content reads while granting authenticated
-- staff the table privileges needed for catalogue administration.
grant select, insert, update, delete on table
  public.tour_products,
  public.tour_prices,
  public.tour_child_price_rules,
  public.tour_child_pricing_notes,
  public.tour_days,
  public.tour_itinerary_items,
  public.tour_day_meals,
  public.tour_route_stops,
  public.tour_highlights,
  public.tour_services,
  public.tour_departure_months,
  public.tour_images,
  public.tour_destinations,
  public.regions,
  public.tour_categories,
  public.tour_meal_types
to authenticated;

drop policy if exists tour_products_admin_all on public.tour_products;
create policy tour_products_admin_all on public.tour_products
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_prices_admin_all on public.tour_prices;
create policy tour_prices_admin_all on public.tour_prices
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_child_price_rules_admin_all on public.tour_child_price_rules;
create policy tour_child_price_rules_admin_all on public.tour_child_price_rules
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_child_pricing_notes_admin_all on public.tour_child_pricing_notes;
create policy tour_child_pricing_notes_admin_all on public.tour_child_pricing_notes
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_days_admin_all on public.tour_days;
create policy tour_days_admin_all on public.tour_days
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_itinerary_items_admin_all on public.tour_itinerary_items;
create policy tour_itinerary_items_admin_all on public.tour_itinerary_items
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_day_meals_admin_all on public.tour_day_meals;
create policy tour_day_meals_admin_all on public.tour_day_meals
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_route_stops_admin_all on public.tour_route_stops;
create policy tour_route_stops_admin_all on public.tour_route_stops
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_highlights_admin_all on public.tour_highlights;
create policy tour_highlights_admin_all on public.tour_highlights
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_services_admin_all on public.tour_services;
create policy tour_services_admin_all on public.tour_services
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_departure_months_admin_all on public.tour_departure_months;
create policy tour_departure_months_admin_all on public.tour_departure_months
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_images_admin_all on public.tour_images;
create policy tour_images_admin_all on public.tour_images
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_destinations_admin_all on public.tour_destinations;
create policy tour_destinations_admin_all on public.tour_destinations
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists regions_admin_all on public.regions;
create policy regions_admin_all on public.regions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_categories_admin_all on public.tour_categories;
create policy tour_categories_admin_all on public.tour_categories
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists tour_meal_types_admin_all on public.tour_meal_types;
create policy tour_meal_types_admin_all on public.tour_meal_types
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on table public.service_submissions to authenticated;
grant update (status, internal_notes) on table public.service_submissions to authenticated;

drop policy if exists service_submissions_admin_read on public.service_submissions;
create policy service_submissions_admin_read on public.service_submissions
  for select to authenticated
  using (public.is_admin());

drop policy if exists service_submissions_admin_update on public.service_submissions;
create policy service_submissions_admin_update on public.service_submissions
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists site_media_admin_insert on storage.objects;
create policy site_media_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists site_media_admin_update on storage.objects;
create policy site_media_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'site-media' and public.is_admin())
  with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists site_media_admin_delete on storage.objects;
create policy site_media_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-media' and public.is_admin());

-- This is intentionally NOT VALID: existing live rows cannot be checked here.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.tour_products'::regclass
      and conname = 'tour_products_published_at_required'
  ) then
    alter table public.tour_products
      add constraint tour_products_published_at_required
      check (status <> 'published' or published_at is not null)
      not valid;
  end if;
end
$$;

-- Checked on 2026-12-01: every published tour has published_at, so enforce it fully.
alter table public.tour_products validate constraint tour_products_published_at_required;
