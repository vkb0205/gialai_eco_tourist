
create index if not exists source_document_tours_tour_id_idx
  on content_private.source_document_tours(tour_id);
create index if not exists blog_posts_cover_media_id_idx
  on public.blog_posts(cover_media_id);
create index if not exists regions_cover_media_id_idx
  on public.regions(cover_media_id);
create index if not exists tour_media_media_id_idx
  on public.tour_media(media_id);
;
