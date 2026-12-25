import { requireClient, toViMessage } from "@/admin/data/errors"
import { mediaUrl } from "@/data/siteMedia"

export type TourStatus = "draft" | "published" | "archived"

export type TourListItem = {
  id: string
  slug: string
  title: string
  categoryCode: string
  regionSlug: string
  regionName: string
  durationDays: number
  durationNights: number
  sortOrder: number
  status: TourStatus
  publishedAt: string | null
  updatedAt: string
  priceMode: "amount" | "contact" | null
  amountVnd: number | null
  coverUrl: string | null
}

export type RegionOption = { slug: string; name: string }

type ProductRow = {
  id: string
  slug: string
  title: string
  category_code: string
  region_slug: string
  duration_days: number
  duration_nights: number
  sort_order: number
  status: TourStatus
  published_at: string | null
  updated_at: string
}
type PriceRow = {
  tour_id: string
  price_mode: "amount" | "contact"
  amount_vnd: number | null
  status: TourStatus
  sort_order: number
}
type ImageRow = { tour_id: string; path: string; sort: number }

export async function fetchTourList(): Promise<{ tours: TourListItem[]; regions: RegionOption[] }> {
  const client = requireClient()
  const [products, prices, images, regions] = await Promise.all([
    client
      .from("tour_products")
      .select(
        "id, slug, title, category_code, region_slug, duration_days, duration_nights, sort_order, status, published_at, updated_at",
      ),
    client
      .from("tour_prices")
      .select("tour_id, price_mode, amount_vnd, status, sort_order")
      .eq("is_card_price", true),
    client.from("tour_images").select("tour_id, path, sort").eq("is_cover", true),
    client.from("regions").select("slug, name, sort_order").order("sort_order"),
  ])
  const failed = products.error ?? prices.error ?? images.error ?? regions.error
  if (failed) throw new Error(toViMessage(failed, "Không thể tải danh sách tour."))

  const regionNames = new Map<string, string>()
  for (const region of regions.data ?? []) regionNames.set(region.slug, region.name)

  // Prefer a published card price, then the lowest sort_order.
  const priceByTour = new Map<string, PriceRow>()
  const rank = (row: PriceRow) => (row.status === "published" ? 0 : 1) * 100000 + row.sort_order
  for (const row of (prices.data ?? []) as PriceRow[]) {
    const current = priceByTour.get(row.tour_id)
    if (!current || rank(row) < rank(current)) priceByTour.set(row.tour_id, row)
  }
  const coverByTour = new Map<string, ImageRow>()
  for (const row of (images.data ?? []) as ImageRow[]) {
    const current = coverByTour.get(row.tour_id)
    if (!current || row.sort < current.sort) coverByTour.set(row.tour_id, row)
  }

  const tours = ((products.data ?? []) as ProductRow[]).map<TourListItem>((row) => {
    const price = priceByTour.get(row.id)
    const cover = coverByTour.get(row.id)
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      categoryCode: row.category_code,
      regionSlug: row.region_slug,
      regionName: regionNames.get(row.region_slug) ?? row.region_slug,
      durationDays: row.duration_days,
      durationNights: row.duration_nights,
      sortOrder: row.sort_order,
      status: row.status,
      publishedAt: row.published_at,
      updatedAt: row.updated_at,
      priceMode: price?.price_mode ?? null,
      amountVnd: price?.amount_vnd ?? null,
      coverUrl: cover ? mediaUrl(cover.path) : null,
    }
  })
  return {
    tours,
    regions: (regions.data ?? []).map((region) => ({ slug: region.slug, name: region.name })),
  }
}

export async function setTourStatus(
  id: string,
  status: TourStatus,
  currentPublishedAt: string | null,
): Promise<{ status: TourStatus; publishedAt: string | null; updatedAt: string }> {
  // The database requires published_at whenever status is "published".
  const publishedAt =
    status === "published" ? (currentPublishedAt ?? new Date().toISOString()) : currentPublishedAt
  const { data, error } = await requireClient()
    .from("tour_products")
    .update({ status, published_at: publishedAt })
    .eq("id", id)
    .select("status, published_at, updated_at")
    .single()
  if (error) throw new Error(toViMessage(error, "Không thể cập nhật trạng thái tour."))
  return {
    status: data.status as TourStatus,
    publishedAt: data.published_at as string | null,
    updatedAt: data.updated_at as string,
  }
}
