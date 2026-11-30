import { requireClient, toViMessage } from "@/admin/data/errors"
import { mediaUrl } from "@/data/siteMedia"

export type RegionStatus = "published" | "archived"

export type AdminRegion = {
  slug: string
  name: string
  nameEn: string
  characterisation: string
  characterisationEn: string
  sortOrder: number
  coverPath: string | null
  coverUrl: string | null
  status: RegionStatus
  tourCount: number
}

export type RegionInput = {
  name: string
  nameEn: string
  characterisation: string
  characterisationEn: string
  sortOrder: number
  status: RegionStatus
  coverPath: string | null
}

export type AdminDestination = {
  id: string
  name: string
  nameEn: string
  usage: number
}

export const MAX_COVER_BYTES = 5 * 1024 * 1024

/** Vietnamese-aware slug: strips diacritics, đ to d, lowercase, hyphens. */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** Maps a Postgres/Storage error to a Vietnamese message. */
export function toRegionMessage(error: unknown, fallback: string): string {
  const code = (error as { code?: string } | null)?.code
  if (code === "23505") return "Đã có mục trùng tên hoặc mã đường dẫn. Vui lòng chọn giá trị khác."
  if (code === "23503") return "Không thể xoá vì đang được sử dụng."
  if (code === "23514") return "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại."
  return toViMessage(error, fallback)
}

type RegionRow = {
  slug: string
  name: string
  name_en: string | null
  characterisation: string | null
  characterisation_en: string | null
  sort_order: number
  cover_path: string | null
  status: RegionStatus
}

export async function fetchRegions(): Promise<AdminRegion[]> {
  const client = requireClient()
  const [regions, tours] = await Promise.all([
    client
      .from("regions")
      .select("slug, name, name_en, characterisation, characterisation_en, sort_order, cover_path, status")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    client.from("tour_products").select("region_slug"),
  ])
  if (regions.error) throw regions.error
  if (tours.error) throw tours.error

  const counts = new Map<string, number>()
  for (const row of tours.data as { region_slug: string }[]) {
    counts.set(row.region_slug, (counts.get(row.region_slug) ?? 0) + 1)
  }
  return (regions.data as RegionRow[]).map((row) => ({
    slug: row.slug,
    name: row.name,
    nameEn: row.name_en ?? "",
    characterisation: row.characterisation ?? "",
    characterisationEn: row.characterisation_en ?? "",
    sortOrder: row.sort_order,
    coverPath: row.cover_path,
    coverUrl: mediaUrl(row.cover_path),
    status: row.status,
    tourCount: counts.get(row.slug) ?? 0,
  }))
}

function toRow(input: RegionInput) {
  return {
    name: input.name.trim(),
    name_en: input.nameEn.trim() || null,
    characterisation: input.characterisation.trim() || null,
    characterisation_en: input.characterisationEn.trim() || null,
    sort_order: input.sortOrder,
    status: input.status,
    cover_path: input.coverPath,
  }
}

export async function createRegion(slug: string, input: RegionInput): Promise<void> {
  const { error } = await requireClient().from("regions").insert({ slug, ...toRow(input) })
  if (error) throw error
}

/** Updates a region; `newSlug` may differ from `slug` only when the region has no tours. */
export async function updateRegion(slug: string, input: RegionInput, newSlug?: string): Promise<void> {
  const patch = newSlug && newSlug !== slug ? { slug: newSlug, ...toRow(input) } : toRow(input)
  const { error } = await requireClient().from("regions").update(patch).eq("slug", slug)
  if (error) throw error
}

export async function deleteRegion(slug: string): Promise<void> {
  const { error } = await requireClient().from("regions").delete().eq("slug", slug)
  if (error) throw error
}

/** Persists a new order by writing each region's index as sort_order. */
export async function reorderRegions(orderedSlugs: string[]): Promise<void> {
  const client = requireClient()
  const results = await Promise.all(
    orderedSlugs.map((slug, index) => client.from("regions").update({ sort_order: index + 1 }).eq("slug", slug)),
  )
  const failed = results.find((result) => result.error)
  if (failed?.error) throw failed.error
}

export async function uploadRegionCover(slug: string, file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Vui lòng chọn tệp hình ảnh.")
  if (file.size > MAX_COVER_BYTES) throw new Error("Ảnh vượt quá 5 MB.")
  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg"
  const path = `regions/${slug}/cover-${Date.now()}.${ext}`
  const { error } = await requireClient()
    .storage.from("site-media")
    .upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false })
  if (error) throw error
  return path
}

export async function fetchDestinations(): Promise<AdminDestination[]> {
  const client = requireClient()
  const [destinations, stops, days, items] = await Promise.all([
    client.from("tour_destinations").select("id, name, name_en").order("name", { ascending: true }),
    client.from("tour_route_stops").select("destination_id"),
    client.from("tour_days").select("overnight_destination_id"),
    client.from("tour_itinerary_items").select("destination_id"),
  ])
  for (const result of [destinations, stops, days, items]) if (result.error) throw result.error

  const usage = new Map<string, number>()
  const bump = (id: string | null | undefined) => {
    if (id) usage.set(id, (usage.get(id) ?? 0) + 1)
  }
  for (const row of stops.data as { destination_id: string | null }[]) bump(row.destination_id)
  for (const row of days.data as { overnight_destination_id: string | null }[]) bump(row.overnight_destination_id)
  for (const row of items.data as { destination_id: string | null }[]) bump(row.destination_id)

  return (destinations.data as { id: string; name: string; name_en: string | null }[]).map((row) => ({
    id: row.id,
    name: row.name,
    nameEn: row.name_en ?? "",
    usage: usage.get(row.id) ?? 0,
  }))
}

export async function createDestination(name: string, nameEn: string): Promise<void> {
  const { error } = await requireClient()
    .from("tour_destinations")
    .insert({ name: name.trim(), name_en: nameEn.trim() || null })
  if (error) throw error
}

export async function updateDestination(id: string, name: string, nameEn: string): Promise<void> {
  const { error } = await requireClient()
    .from("tour_destinations")
    .update({ name: name.trim(), name_en: nameEn.trim() || null })
    .eq("id", id)
  if (error) throw error
}

export async function deleteDestination(id: string): Promise<void> {
  const { error } = await requireClient().from("tour_destinations").delete().eq("id", id)
  if (error) throw error
}
