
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
    or exists (
      select 1
      from public.tour_days d
      join public.tour_products t on t.id = d.tour_id
      where d.overnight_destination_id = tour_destinations.id and t.status = 'published'
    )
  );
;
