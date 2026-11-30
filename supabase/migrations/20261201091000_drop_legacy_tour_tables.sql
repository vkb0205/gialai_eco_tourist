begin;

do $$
begin
  if exists (
    select 1
    from public.tour_images ti
    left join public.tour_products tp on tp.id = ti.tour_id
    where tp.id is null
  ) then
    raise exception 'Cannot drop legacy tour tables: tour_images contains tour_id values missing from tour_products';
  end if;

  if exists (select 1 from public.media_assets) then
    raise exception 'Cannot drop legacy tour tables: media_assets must be empty';
  end if;
end
$$;

alter table public.tour_images
  drop constraint if exists tour_images_tour_id_fkey;
alter table public.tour_images
  add constraint tour_images_tour_id_fkey
  foreign key (tour_id) references public.tour_products(id) on delete cascade;

alter table content_private.source_document_tours
  drop constraint if exists source_document_tours_tour_id_fkey;
alter table content_private.source_document_tours
  add constraint source_document_tours_tour_id_fkey
  foreign key (tour_id) references public.tour_products(id) on delete cascade;

alter table public.regions
  drop constraint if exists regions_cover_media_id_fkey;
alter table public.blog_posts
  drop constraint if exists blog_posts_cover_media_id_fkey;

drop index if exists public.regions_cover_media_id_idx;
drop index if exists public.blog_posts_cover_media_id_idx;

alter table public.regions drop column cover_media_id;
alter table public.regions add column cover_path text;
alter table public.blog_posts drop column cover_media_id;
alter table public.blog_posts add column cover_path text;

drop table public.tour_media;
drop table public.tour_product_media;
drop table public.tour_price_options;
drop table public.tour_itinerary_days;
drop table public.tours;
drop table public.media_assets;

commit;
