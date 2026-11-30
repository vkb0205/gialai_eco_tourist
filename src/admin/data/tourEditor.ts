import { requireClient } from "@/admin/data/errors"
import type { TourStatus } from "@/admin/data/tours"
import { mediaUrl } from "@/data/siteMedia"

/* ------------------------------------------------------------------ types */

/** A bilingual text value: Vietnamese is the source, English is optional. */
export type Bi = { vi: string; en: string }
export const bi = (vi = "", en = ""): Bi => ({ vi, en })

let counter = 0
export function uid(): string {
  counter += 1
  return `k${Date.now().toString(36)}${counter}${Math.random().toString(36).slice(2, 6)}`
}

export type Difficulty = "" | "de" | "vua" | "kho"

export type RouteStopForm = { key: string; destinationId: string; label: Bi }
export type PriceForm = {
  key: string
  mode: "amount" | "contact"
  amount: string
  basis: "per_person" | "per_group"
  minGuests: string
  maxGuests: string
  validFrom: string
  validUntil: string
  condition: Bi
  isCard: boolean
  status: TourStatus
  verifiedAt: string | null
}
export type ChildMethod = "free" | "percent_of_adult" | "fixed_amount" | "contact"
export type ChildRuleForm = {
  key: string
  minAge: string
  maxAge: string
  method: ChildMethod
  percent: string
  amount: string
  description: Bi
}
export type ItemForm = {
  key: string
  start: string
  end: string
  timeLabel: Bi
  title: Bi
  description: Bi
  destinationId: string
}
export type DayForm = {
  key: string
  title: Bi
  overnightId: string
  accommodation: Bi
  meals: string[]
  items: ItemForm[]
}
export type ServiceForm = { key: string; type: "included" | "excluded"; text: Bi }
export type HighlightForm = { key: string; text: Bi }
export type ImageForm = { key: string; path: string; alt: Bi; isCover: boolean }

export type TourForm = {
  id: string | null
  status: TourStatus
  publishedAt: string | null
  lastReviewedAt: string | null
  slug: string
  slugTouched: boolean
  title: Bi
  summary: Bi
  categoryCode: string
  regionSlug: string
  theme: string
  durationDays: string
  durationNights: string
  difficulty: Difficulty
  groupMax: string
  groupLabel: Bi
  departureText: Bi
  departureMonths: number[]
  featured: boolean
  sortOrder: string
  impact: Bi
  routeStops: RouteStopForm[]
  prices: PriceForm[]
  childRules: ChildRuleForm[]
  childNote: Bi
  days: DayForm[]
  services: ServiceForm[]
  highlights: HighlightForm[]
  images: ImageForm[]
  accommodation: Bi
  transport: Bi
  surcharge: Bi
  cancellation: Bi
}

export type Destination = { id: string; name: string; nameEn: string }
export type Lookups = {
  categories: { code: string; label: string }[]
  regions: { slug: string; name: string }[]
  themes: { code: string; label: string }[]
  destinations: Destination[]
  meals: { code: string; label: string }[]
}

export function blankTour(): TourForm {
  return {
    id: null,
    status: "draft",
    publishedAt: null,
    lastReviewedAt: null,
    slug: "",
    slugTouched: false,
    title: bi(),
    summary: bi(),
    categoryCode: "",
    regionSlug: "",
    theme: "",
    durationDays: "",
    durationNights: "",
    difficulty: "",
    groupMax: "",
    groupLabel: bi(),
    departureText: bi(),
    departureMonths: [],
    featured: false,
    sortOrder: "0",
    impact: bi(),
    routeStops: [],
    prices: [],
    childRules: [],
    childNote: bi(),
    days: [],
    services: [],
    highlights: [],
    images: [],
    accommodation: bi(),
    transport: bi(),
    surcharge: bi(),
    cancellation: bi(),
  }
}

/* ---------------------------------------------------------------- helpers */

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "")
}

/** "3490000" becomes "3.490.000". */
export function groupDigits(value: string): string {
  return digitsOnly(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}

export function publicTourUrl(slug: string): string {
  return `${import.meta.env.BASE_URL}#/tour?slug=${encodeURIComponent(slug)}`
}

export function imageUrl(path: string): string | null {
  return mediaUrl(path)
}

/* --------------------------------------------------------------- loading */

// Rows come back untyped from the Supabase client; these helpers keep the
// mapping code readable.
type Row = Record<string, unknown>
const str = (value: unknown): string => (value === null || value === undefined ? "" : String(value))
const num = (value: unknown): string => (value === null || value === undefined ? "" : String(Number(value)))
const biOf = (vi: unknown, en: unknown): Bi => bi(str(vi), str(en))
const hhmm = (value: unknown): string => str(value).slice(0, 5)

function fail(error: { message?: string } | null, fallback: string): never {
  throw Object.assign(new Error(fallback), { cause: error })
}

export async function loadLookups(): Promise<Lookups> {
  const client = requireClient()
  const [categories, regions, themes, destinations, meals] = await Promise.all([
    client.from("tour_categories").select("code, label, sort_order").order("sort_order"),
    client.from("regions").select("slug, name, sort_order").order("sort_order"),
    client.from("tour_themes").select("code, label, sort_order").order("sort_order"),
    client.from("tour_destinations").select("id, name, name_en").order("name"),
    client.from("tour_meal_types").select("code, label"),
  ])
  const failed = categories.error ?? regions.error ?? themes.error ?? destinations.error ?? meals.error
  if (failed) fail(failed, "Không thể tải danh mục dùng chung.")
  const mealOrder = ["breakfast", "lunch", "dinner"]
  const rank = (code: string) => (mealOrder.includes(code) ? mealOrder.indexOf(code) : 99)
  return {
    categories: (categories.data ?? []).map((r: Row) => ({ code: str(r.code), label: str(r.label) })),
    regions: (regions.data ?? []).map((r: Row) => ({ slug: str(r.slug), name: str(r.name) })),
    themes: (themes.data ?? []).map((r: Row) => ({ code: str(r.code), label: str(r.label) })),
    destinations: (destinations.data ?? []).map((r: Row) => ({
      id: str(r.id),
      name: str(r.name),
      nameEn: str(r.name_en),
    })),
    meals: (meals.data ?? [])
      .map((r: Row) => ({ code: str(r.code), label: str(r.label) }))
      .sort((a: { code: string }, b: { code: string }) => rank(a.code) - rank(b.code) || a.code.localeCompare(b.code)),
  }
}

export async function loadTour(id: string): Promise<TourForm> {
  const client = requireClient()
  const byTour = (table: string) => client.from(table).select("*").eq("tour_id", id)
  const [product, prices, rules, note, highlights, services, months, stops, days, images] = await Promise.all([
    client.from("tour_products").select("*").eq("id", id).maybeSingle(),
    byTour("tour_prices").order("sort_order"),
    byTour("tour_child_price_rules").order("rule_order"),
    byTour("tour_child_pricing_notes").maybeSingle(),
    byTour("tour_highlights").order("item_order"),
    byTour("tour_services").order("item_order"),
    byTour("tour_departure_months").order("month_number"),
    byTour("tour_route_stops").order("stop_order"),
    byTour("tour_days").order("day_number"),
    byTour("tour_images").order("sort"),
  ])
  const failed =
    product.error ?? prices.error ?? rules.error ?? note.error ?? highlights.error ?? services.error ??
    months.error ?? stops.error ?? days.error ?? images.error
  if (failed) fail(failed, "Không thể tải tour.")
  if (!product.data) throw new Error("Không tìm thấy tour này.")

  const dayRows = (days.data ?? []) as Row[]
  const dayIds = dayRows.map((d) => str(d.id))
  let mealRows: Row[] = []
  let itemRows: Row[] = []
  if (dayIds.length > 0) {
    const [meals, items] = await Promise.all([
      client.from("tour_day_meals").select("*").in("day_id", dayIds),
      client.from("tour_itinerary_items").select("*").in("day_id", dayIds).order("item_order"),
    ])
    const failedChildren = meals.error ?? items.error
    if (failedChildren) fail(failedChildren, "Không thể tải lịch trình.")
    mealRows = (meals.data ?? []) as Row[]
    itemRows = (items.data ?? []) as Row[]
  }

  const p = product.data as Row
  const form: TourForm = {
    id: str(p.id),
    status: p.status as TourStatus,
    publishedAt: (p.published_at as string | null) ?? null,
    lastReviewedAt: (p.last_reviewed_at as string | null) ?? null,
    slug: str(p.slug),
    slugTouched: true,
    title: biOf(p.title, p.title_en),
    summary: biOf(p.summary, p.summary_en),
    categoryCode: str(p.category_code),
    regionSlug: str(p.region_slug),
    theme: str(p.theme),
    durationDays: num(p.duration_days),
    durationNights: num(p.duration_nights),
    difficulty: (str(p.difficulty) as Difficulty) || "",
    groupMax: num(p.group_max),
    groupLabel: biOf(p.group_label, p.group_label_en),
    departureText: biOf(p.departure_text, p.departure_text_en),
    departureMonths: ((months.data ?? []) as Row[]).map((r) => Number(r.month_number)),
    featured: Boolean(p.featured),
    sortOrder: num(p.sort_order) || "0",
    impact: biOf(p.impact, p.impact_en),
    routeStops: ((stops.data ?? []) as Row[]).map((r) => ({
      key: uid(),
      destinationId: str(r.destination_id),
      label: biOf(r.public_label, r.public_label_en),
    })),
    prices: ((prices.data ?? []) as Row[]).map((r) => ({
      key: uid(),
      mode: r.price_mode as "amount" | "contact",
      amount: r.amount_vnd === null ? "" : str(r.amount_vnd),
      basis: r.price_basis as "per_person" | "per_group",
      minGuests: num(r.min_guests),
      maxGuests: num(r.max_guests),
      validFrom: str(r.valid_from),
      validUntil: str(r.valid_until),
      condition: biOf(r.condition_text, r.condition_text_en),
      isCard: Boolean(r.is_card_price),
      status: r.status as TourStatus,
      verifiedAt: (r.verified_at as string | null) ?? null,
    })),
    childRules: ((rules.data ?? []) as Row[]).map((r) => ({
      key: uid(),
      minAge: num(r.min_age_years),
      maxAge: num(r.max_age_years),
      method: r.pricing_method as ChildMethod,
      percent: num(r.percentage_of_adult),
      amount: r.amount_vnd === null ? "" : str(r.amount_vnd),
      description: biOf(r.description, r.description_en),
    })),
    childNote: note.data ? biOf((note.data as Row).policy_text, (note.data as Row).policy_text_en) : bi(),
    days: dayRows.map((d) => ({
      key: uid(),
      title: biOf(d.title, d.title_en),
      overnightId: str(d.overnight_destination_id),
      accommodation: biOf(d.accommodation_notes, d.accommodation_notes_en),
      meals: mealRows.filter((m) => m.day_id === d.id).map((m) => str(m.meal_type_code)),
      items: itemRows
        .filter((i) => i.day_id === d.id)
        .map((i) => ({
          key: uid(),
          start: hhmm(i.start_time),
          end: hhmm(i.end_time),
          timeLabel: biOf(i.time_label, i.time_label_en),
          title: biOf(i.title, i.title_en),
          description: biOf(i.description, i.description_en),
          destinationId: str(i.destination_id),
        })),
    })),
    services: ((services.data ?? []) as Row[])
      .map((r) => ({
        key: uid(),
        type: r.service_type as "included" | "excluded",
        text: biOf(r.description, r.description_en),
        order: Number(r.item_order),
      }))
      .sort((a, b) => a.order - b.order)
      .map(({ key, type, text }) => ({ key, type, text })),
    highlights: ((highlights.data ?? []) as Row[]).map((r) => ({
      key: uid(),
      text: biOf(r.text_value, r.text_value_en),
    })),
    images: ((images.data ?? []) as Row[]).map((r) => ({
      key: uid(),
      path: str(r.path),
      alt: biOf(r.alt, r.alt_en),
      isCover: Boolean(r.is_cover),
    })),
    accommodation: biOf(p.accommodation_notes, p.accommodation_notes_en),
    transport: biOf(p.transport_notes, p.transport_notes_en),
    surcharge: biOf(p.surcharge_policy, p.surcharge_policy_en),
    cancellation: biOf(p.cancellation_policy, p.cancellation_policy_en),
  }
  return form
}

/* ---------------------------------------------------------------- saving */

const text = (value: string): string | null => (value.trim() === "" ? null : value.trim())
const enText = (value: Bi): string | null => text(value.en)
const toInt = (value: string): number | null => (value.trim() === "" ? null : Number(value))

/** Maps the form to the `admin_save_tour` payload (see the bilingual migration). */
export function buildPayload(form: TourForm, status: TourStatus): Record<string, unknown> {
  const tour: Record<string, unknown> = {
    slug: form.slug.trim(),
    title: form.title.vi.trim(),
    title_en: enText(form.title),
    summary: form.summary.vi.trim(),
    summary_en: enText(form.summary),
    category_code: form.categoryCode,
    region_slug: form.regionSlug,
    theme: form.theme || null,
    duration_days: toInt(form.durationDays),
    duration_nights: toInt(form.durationNights) ?? 0,
    departure_text: text(form.departureText.vi),
    departure_text_en: enText(form.departureText),
    difficulty: form.difficulty || null,
    group_max: toInt(form.groupMax),
    group_label: text(form.groupLabel.vi),
    group_label_en: enText(form.groupLabel),
    impact: text(form.impact.vi),
    impact_en: enText(form.impact),
    accommodation_notes: text(form.accommodation.vi),
    accommodation_notes_en: enText(form.accommodation),
    transport_notes: text(form.transport.vi),
    transport_notes_en: enText(form.transport),
    surcharge_policy: text(form.surcharge.vi),
    surcharge_policy_en: enText(form.surcharge),
    cancellation_policy: text(form.cancellation.vi),
    cancellation_policy_en: enText(form.cancellation),
    featured: form.featured,
    sort_order: toInt(form.sortOrder) ?? 0,
    status,
    published_at: form.publishedAt,
    last_reviewed_at: form.lastReviewedAt,
  }
  if (form.id) tour.id = form.id

  return {
    tour,
    prices: form.prices.map((p, index) => ({
      price_mode: p.mode,
      amount_vnd: p.mode === "amount" ? toInt(p.amount) : null,
      currency_code: "VND",
      price_basis: p.basis,
      min_guests: toInt(p.minGuests),
      max_guests: toInt(p.maxGuests),
      condition_text: p.condition.vi.trim(),
      condition_text_en: enText(p.condition),
      valid_from: text(p.validFrom),
      valid_until: text(p.validUntil),
      is_card_price: p.isCard,
      status: p.status,
      verified_at: p.verifiedAt,
      sort_order: index + 1,
    })),
    child_price_rules: form.childRules.map((r) => ({
      min_age_years: r.minAge.trim() === "" ? null : Number(r.minAge),
      max_age_years: r.maxAge.trim() === "" ? null : Number(r.maxAge),
      pricing_method: r.method,
      percentage_of_adult: r.method === "percent_of_adult" ? Number(r.percent) : null,
      amount_vnd: r.method === "fixed_amount" ? toInt(r.amount) : null,
      description: r.description.vi.trim(),
      description_en: enText(r.description),
    })),
    child_pricing_note: text(form.childNote.vi)
      ? { policy_text: form.childNote.vi.trim(), policy_text_en: enText(form.childNote) }
      : null,
    highlights: form.highlights
      .filter((h) => h.text.vi.trim() !== "")
      .map((h) => ({ text_value: h.text.vi.trim(), text_value_en: enText(h.text) })),
    services: form.services
      .filter((s) => s.text.vi.trim() !== "")
      .map((s) => ({ service_type: s.type, description: s.text.vi.trim(), description_en: enText(s.text) })),
    departure_months: [...form.departureMonths].sort((a, b) => a - b),
    route_stops: form.routeStops.map((s) => ({
      destination_id: s.destinationId,
      public_label: text(s.label.vi),
      public_label_en: enText(s.label),
    })),
    days: form.days.map((d, index) => ({
      day_number: index + 1,
      title: d.title.vi.trim(),
      title_en: enText(d.title),
      overnight_destination_id: d.overnightId || null,
      accommodation_notes: text(d.accommodation.vi),
      accommodation_notes_en: enText(d.accommodation),
      meals: d.meals,
      items: d.items.map((i) => ({
        start_time: text(i.start),
        end_time: text(i.end),
        time_label: text(i.timeLabel.vi),
        time_label_en: enText(i.timeLabel),
        title: i.title.vi.trim(),
        title_en: enText(i.title),
        description: i.description.vi.trim(),
        description_en: enText(i.description),
        destination_id: i.destinationId || null,
      })),
    })),
    images: form.images.map((img, index) => ({
      path: img.path,
      sort: index,
      alt: text(img.alt.vi),
      alt_en: enText(img.alt),
      is_cover: img.isCover,
    })),
  }
}

export type SaveError = { message: string; field?: string }

/** Turns a Supabase/Postgres error from the save or delete RPC into Vietnamese. */
export function mapSaveError(error: unknown): SaveError {
  if (error instanceof TypeError) {
    return { message: "Không thể kết nối. Vui lòng kiểm tra mạng và thử lại." }
  }
  const e = error as { code?: string; message?: string; details?: string } | null
  const raw = `${e?.message ?? ""} ${e?.details ?? ""}`
  const constraint = /constraint "([^"]+)"/.exec(raw)?.[1] ?? ""
  if (e?.code === "42501" || /admin only/.test(raw)) {
    return { message: "Bạn không có quyền thực hiện thao tác này." }
  }
  if (/at most one image/.test(raw)) return { message: "Chỉ được chọn một ảnh bìa." }
  if (/at most one price/.test(raw)) return { message: "Chỉ được chọn một mức giá làm giá thẻ." }
  if (/day_number/.test(raw)) return { message: "Số thứ tự các ngày bị trùng. Vui lòng thử lại." }
  if (/only draft or archived/.test(raw)) {
    return { message: "Chỉ có thể xoá tour ở trạng thái nháp hoặc lưu trữ." }
  }
  if (e?.code === "23505") {
    if (/slug/.test(constraint) || /slug/.test(raw)) {
      return { message: "Slug này đã được dùng cho tour khác. Hãy chọn slug khác.", field: "slug" }
    }
    if (/tour_images/.test(raw)) return { message: "Có ảnh bị trùng trong tour." }
    return { message: "Dữ liệu bị trùng lặp. Vui lòng kiểm tra lại." }
  }
  if (e?.code === "23503") {
    return { message: "Một mục đã chọn (khu vực, loại tour, chủ đề hoặc điểm đến) không còn tồn tại. Hãy tải lại trang." }
  }
  if (e?.code === "23514") {
    if (/tour_prices/.test(raw)) {
      return { message: "Mức giá không hợp lệ: kiểm tra số tiền, số khách tối thiểu/tối đa và ngày hiệu lực." }
    }
    if (/child_price_rules/.test(raw)) {
      return { message: "Giá trẻ em không hợp lệ: kiểm tra độ tuổi và giá trị theo quy tắc đã chọn." }
    }
    if (/itinerary_items/.test(raw)) {
      return { message: "Hoạt động trong lịch trình không hợp lệ: giờ kết thúc phải sau giờ bắt đầu." }
    }
    if (/published_at/.test(raw)) return { message: "Tour đã xuất bản cần có ngày xuất bản." }
    if (/duration/.test(raw)) return { message: "Số ngày phải lớn hơn 0 và số đêm không được âm.", field: "durationDays" }
    if (/group_max/.test(raw)) return { message: "Số khách tối đa phải lớn hơn 0.", field: "groupMax" }
    if (/slug/.test(raw)) return { message: "Slug không hợp lệ.", field: "slug" }
    if (/highlights|services/.test(raw)) return { message: "Có dòng bao gồm hoặc điểm nổi bật bị để trống." }
    return { message: "Dữ liệu không hợp lệ, vui lòng kiểm tra lại các trường đã nhập." }
  }
  return { message: "Không thể lưu tour. Vui lòng thử lại." }
}

export async function saveTour(form: TourForm, status: TourStatus): Promise<string> {
  const { data, error } = await requireClient().rpc("admin_save_tour", { payload: buildPayload(form, status) })
  if (error) throw error
  return String(data)
}

export async function deleteTour(id: string): Promise<void> {
  const { error } = await requireClient().rpc("admin_delete_tour", { tour_id: id })
  if (error) throw error
}

/* ---------------------------------------------------------- destinations */

export async function createDestination(name: string, nameEn: string): Promise<Destination> {
  const { data, error } = await requireClient()
    .from("tour_destinations")
    .insert({ name: name.trim(), name_en: text(nameEn) })
    .select("id, name, name_en")
    .single()
  if (error) {
    if (error.code === "23505") throw new Error("Điểm đến này đã tồn tại.")
    throw new Error(mapSaveError(error).message)
  }
  return { id: str(data.id), name: str(data.name), nameEn: str(data.name_en) }
}

/* ---------------------------------------------------------------- images */

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
}

/** Uploads to site-media under tours/<slug>/ (the same folder the import script uses). */
export async function uploadTourImage(slug: string, file: File): Promise<string> {
  const extension = EXTENSIONS[file.type] ?? (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "")
  const path = `tours/${slug}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${extension || "jpg"}`
  const { error } = await requireClient()
    .storage.from("site-media")
    .upload(path, file, { contentType: file.type || undefined, cacheControl: "31536000", upsert: false })
  if (error) throw new Error("Không thể tải ảnh lên. Vui lòng thử lại.")
  return path
}
