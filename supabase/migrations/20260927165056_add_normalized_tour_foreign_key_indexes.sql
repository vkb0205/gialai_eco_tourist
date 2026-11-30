
create index if not exists tour_day_meals_meal_type_idx
  on public.tour_day_meals (meal_type_code);

create index if not exists tour_days_overnight_destination_idx
  on public.tour_days (overnight_destination_id);

create index if not exists tour_itinerary_items_destination_idx
  on public.tour_itinerary_items (destination_id);

create index if not exists tour_product_media_media_idx
  on public.tour_product_media (media_id);

create index if not exists tour_products_category_idx
  on public.tour_products (category_code);

create index if not exists tour_products_region_idx
  on public.tour_products (region_slug);
;
