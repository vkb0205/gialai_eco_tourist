
create extension if not exists pgcrypto;

create schema if not exists content_private;

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('public-media', 'source-originals')),
  object_path text not null,
  kind text not null check (kind in ('image', 'brochure', 'source_document')),
  alt_text text not null default '',
  caption text,
  mime_type text not null,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (bucket, object_path),
  check (kind <> 'image' or status <> 'published' or length(trim(alt_text)) > 0)
);

create table if not exists public.regions (
  slug text primary key check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null,
  characterisation text,
  sort_order integer not null default 0,
  cover_media_id uuid references public.media_assets(id) on delete set null,
  status text not null default 'published' check (status in ('published', 'archived')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.tours (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  summary text not null,
  category text not null default 'domestic' check (category in ('domestic', 'international')),
  region_slug text not null references public.regions(slug) on update cascade,
  destinations text[] not null default '{}',
  theme text,
  duration_days smallint not null check (duration_days > 0),
  duration_nights smallint not null check (duration_nights >= 0),
  starting_price_vnd bigint check (starting_price_vnd is null or starting_price_vnd >= 0),
  departure_text text,
  departure_months smallint[] check (departure_months is null or departure_months <@ array[1,2,3,4,5,6,7,8,9,10,11,12]::smallint[]),
  difficulty text check (difficulty is null or difficulty in ('de', 'vua', 'kho')),
  group_max smallint check (group_max is null or group_max > 0),
  group_label text,
  highlights text[] not null default '{}',
  impact text,
  inclusions text[] not null default '{}',
  exclusions text[] not null default '{}',
  accommodation_notes text,
  transport_notes text,
  child_policy text,
  surcharge_policy text,
  cancellation_policy text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (status <> 'published' or (published_at is not null and last_reviewed_at is not null))
);

create table if not exists public.tour_itinerary_days (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  day_number smallint not null check (day_number > 0),
  title text not null,
  body_md text not null,
  meals text[] not null default '{}',
  overnight_location text,
  accommodation_notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (tour_id, day_number)
);

create table if not exists public.tour_price_options (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  amount_vnd bigint check (amount_vnd is null or amount_vnd >= 0),
  currency char(3) not null default 'VND',
  price_basis text not null default 'per_person' check (price_basis in ('per_person', 'per_group')),
  min_guests smallint check (min_guests is null or min_guests > 0),
  max_guests smallint check (max_guests is null or max_guests > 0),
  valid_from date,
  valid_until date,
  condition_text text not null check (length(trim(condition_text)) > 0),
  is_card_price boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  verified_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (min_guests is null or max_guests is null or min_guests <= max_guests),
  check (valid_from is null or valid_until is null or valid_from <= valid_until),
  check (amount_vnd is not null or length(trim(condition_text)) > 0),
  check (status <> 'published' or verified_at is not null)
);

create unique index if not exists tour_price_options_one_card_price
  on public.tour_price_options(tour_id)
  where status = 'published' and is_card_price;

create table if not exists public.tour_media (
  tour_id uuid not null references public.tours(id) on delete cascade,
  media_id uuid not null references public.media_assets(id) on delete cascade,
  role text not null check (role in ('cover', 'gallery', 'brochure')),
  sort_order integer not null default 0,
  caption text,
  alt_text text,
  primary key (tour_id, media_id)
);

create unique index if not exists tour_media_one_cover
  on public.tour_media(tour_id)
  where role = 'cover';

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  excerpt text,
  body_md text not null,
  cover_media_id uuid references public.media_assets(id) on delete set null,
  tags text[] not null default '{}',
  author_name text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (status <> 'published' or published_at is not null)
);

create table if not exists content_private.source_documents (
  id uuid primary key default gen_random_uuid(),
  original_filename text not null,
  storage_path text not null,
  file_hash text not null unique,
  file_type text not null,
  extracted_text text,
  extracted_draft jsonb not null default '{}'::jsonb,
  review_status text not null default 'unreviewed' check (review_status in ('unreviewed', 'in_review', 'approved', 'rejected')),
  review_notes text,
  imported_at timestamptz not null default timezone('utc', now()),
  reviewed_at timestamptz
);

create table if not exists content_private.source_document_tours (
  source_document_id uuid not null references content_private.source_documents(id) on delete cascade,
  tour_id uuid not null references public.tours(id) on delete cascade,
  relationship text not null check (relationship in ('primary', 'revision', 'supporting')),
  notes text,
  primary key (source_document_id, tour_id)
);

create index if not exists tours_status_featured_sort_idx
  on public.tours(status, featured, sort_order);
create index if not exists tours_region_idx on public.tours(region_slug);
create index if not exists tours_published_price_idx
  on public.tours(starting_price_vnd) where status = 'published';
create index if not exists tours_duration_idx on public.tours(duration_days);
create index if not exists itinerary_tour_day_idx
  on public.tour_itinerary_days(tour_id, day_number);
create index if not exists price_options_tour_status_sort_idx
  on public.tour_price_options(tour_id, status, sort_order);
create index if not exists blog_posts_status_published_idx
  on public.blog_posts(status, published_at);
create index if not exists tour_media_tour_role_sort_idx
  on public.tour_media(tour_id, role, sort_order);

grant usage on schema public to anon, authenticated;
grant select on public.regions, public.tours, public.tour_itinerary_days,
  public.tour_price_options, public.media_assets, public.tour_media, public.blog_posts
  to anon, authenticated;
revoke all on schema content_private from public, anon, authenticated;
revoke all on all tables in schema content_private from public, anon, authenticated;

alter table public.regions enable row level security;
alter table public.tours enable row level security;
alter table public.tour_itinerary_days enable row level security;
alter table public.tour_price_options enable row level security;
alter table public.media_assets enable row level security;
alter table public.tour_media enable row level security;
alter table public.blog_posts enable row level security;

drop policy if exists regions_public_read on public.regions;
create policy regions_public_read on public.regions
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists tours_public_read on public.tours;
create policy tours_public_read on public.tours
  for select to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

drop policy if exists itinerary_public_read on public.tour_itinerary_days;
create policy itinerary_public_read on public.tour_itinerary_days
  for select to anon, authenticated
  using (exists (
    select 1 from public.tours t
    where t.id = tour_id
      and t.status = 'published'
      and t.published_at is not null
      and t.published_at <= now()
  ));

drop policy if exists prices_public_read on public.tour_price_options;
create policy prices_public_read on public.tour_price_options
  for select to anon, authenticated
  using (status = 'published' and exists (
    select 1 from public.tours t
    where t.id = tour_id
      and t.status = 'published'
      and t.published_at is not null
      and t.published_at <= now()
  ));

drop policy if exists media_public_read on public.media_assets;
create policy media_public_read on public.media_assets
  for select to anon, authenticated
  using (bucket = 'public-media' and status = 'published');

drop policy if exists tour_media_public_read on public.tour_media;
create policy tour_media_public_read on public.tour_media
  for select to anon, authenticated
  using (exists (
    select 1
    from public.tours t
    join public.media_assets m on m.id = media_id
    where t.id = tour_id
      and t.status = 'published'
      and t.published_at is not null
      and t.published_at <= now()
      and m.bucket = 'public-media'
      and m.status = 'published'
  ));

drop policy if exists blog_public_read on public.blog_posts;
create policy blog_public_read on public.blog_posts
  for select to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());
;
