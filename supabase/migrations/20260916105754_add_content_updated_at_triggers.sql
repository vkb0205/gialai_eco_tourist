
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists regions_set_updated_at on public.regions;
create trigger regions_set_updated_at before update on public.regions
for each row execute function public.set_updated_at();

drop trigger if exists tours_set_updated_at on public.tours;
create trigger tours_set_updated_at before update on public.tours
for each row execute function public.set_updated_at();

drop trigger if exists itinerary_days_set_updated_at on public.tour_itinerary_days;
create trigger itinerary_days_set_updated_at before update on public.tour_itinerary_days
for each row execute function public.set_updated_at();

drop trigger if exists price_options_set_updated_at on public.tour_price_options;
create trigger price_options_set_updated_at before update on public.tour_price_options
for each row execute function public.set_updated_at();

drop trigger if exists media_assets_set_updated_at on public.media_assets;
create trigger media_assets_set_updated_at before update on public.media_assets
for each row execute function public.set_updated_at();

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at before update on public.blog_posts
for each row execute function public.set_updated_at();
;
