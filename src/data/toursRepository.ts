import { regionName } from "@/data/regions"
import type { RegionSlug } from "@/data/regions"
import type { Difficulty, Theme, Tour } from "@/data/tours"
import { tourGroups } from "@/data/tours"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"
import { mediaUrl } from "@/data/siteMedia"
import { getLang, translate } from "@/i18n"
import type { Lang } from "@/i18n"

type JsonObject = Record<string, unknown>

type PublicTourCardRow = {
  id: string
  slug: string
  title: string
  summary: string
  category_code: string
  region_slug: string
  theme: string | null
  duration_days: number
  duration_nights: number
  departure_text: string | null
  difficulty: string | null
  group_max: number | null
  group_label: string | null
  impact: string | null
  featured: boolean
  sort_order: number
  route: unknown
  departure_months: unknown
  highlights: unknown
  price_mode: "amount" | "contact"
  card_price_vnd: number | null
  image_url: string | null
  title_en: string | null
  summary_en: string | null
  departure_text_en: string | null
  group_label_en: string | null
  impact_en: string | null
  highlights_en: unknown
}

type PublicTourDetailRow = PublicTourCardRow & {
  accommodation_notes: string | null
  transport_notes: string | null
  surcharge_policy: string | null
  cancellation_policy: string | null
  itinerary: unknown
  included_services: unknown
  excluded_services: unknown
  child_price_rules: unknown
  child_pricing_note: string | null
  prices: unknown
  accommodation_notes_en: string | null
  transport_notes_en: string | null
  surcharge_policy_en: string | null
  cancellation_policy_en: string | null
  included_services_en: unknown
  excluded_services_en: unknown
  child_pricing_note_en: string | null
}

export type TourItineraryDay = {
  dayNumber: number
  title: string
  body: string
  meals: string[]
  overnightLocation: string | null
  accommodationNotes: string | null
  items: TourItineraryItem[]
}

export type TourItineraryItem = {
  order: number
  startTime: string | null
  endTime: string | null
  timeLabel: string | null
  title: string
  description: string
  destination: string | null
}

export type TourPriceOption = {
  amountVnd: number | null
  priceBasis: "per_person" | "per_group"
  minGuests: number | null
  maxGuests: number | null
  validFrom: string | null
  validUntil: string | null
  conditionText: string
  isCardPrice: boolean
}

export type TourDetails = Tour & {
  destinations: string[]
  departureText: string | null
  groupLabel: string | null
  inclusions: string[]
  exclusions: string[]
  accommodationNotes: string | null
  transportNotes: string | null
  childPolicy: string | null
  surchargePolicy: string | null
  cancellationPolicy: string | null
  itinerary: TourItineraryDay[]
  priceOptions: TourPriceOption[]
  galleryImages: TourGalleryImage[]
}

export type TourGalleryImage = {
  src: string | null
  slug: string
  path?: string
  alt: string
}

type PublicTourImageRow = {
  tour_id: string
  path: string
  sort: number
  alt: string | null
  alt_en: string | null
  is_cover: boolean
}

const regionSlugMap: Record<string, RegionSlug> = {
  "tay-nguyen": "tay-nguyen",
  "tay-bac": "mien-bac",
  "dong-bac": "mien-bac",
  "bac-bo": "mien-bac",
  "bac-trung-bo": "mien-trung",
  "nam-trung-bo": "mien-trung",
  "dong-nam-bo": "mien-nam",
  "dong-bang-song-cuu-long": "mien-nam",
}

/** English text when English is active and present, otherwise the Vietnamese source. */
function pick(lang: Lang, vi: string, en: unknown): string
function pick(lang: Lang, vi: string | null, en: unknown): string | null
function pick(lang: Lang, vi: string | null, en: unknown): string | null {
  return lang === "en" && typeof en === "string" && en.trim() ? en : vi
}

/** Localise a string array using a parallel (nullable) English array. */
function pickArray(lang: Lang, vi: unknown, en: unknown): string[] {
  const base = stringArrayOrNull(vi)
  if (lang !== "en" || !Array.isArray(en)) return base.filter((v): v is string => v !== null)
  return base.flatMap((value, index) =>
    value === null ? [] : [pick(lang, value, en[index])],
  )
}

function stringArrayOrNull(value: unknown): (string | null)[] {
  return Array.isArray(value)
    ? value.map((item) => (typeof item === "string" ? item : null))
    : []
}

function asObject(value: unknown): JsonObject | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as JsonObject)
    : null
}

function numberArray(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((item): item is number => typeof item === "number")
    : []
}

function mealArray(value: unknown, lang: Lang = "vi", valueEn?: unknown): string[] {
  const priority = (meal: string) => {
    const normalized = meal.toLocaleLowerCase("vi-VN")
    if (normalized.includes("sáng")) return 0
    if (normalized.includes("trưa")) return 1
    if (normalized.includes("tối")) return 2
    return 3
  }

  return stringArrayOrNull(value)
    .flatMap((meal, index) =>
      meal === null
        ? []
        : [{ label: pick(lang, meal, Array.isArray(valueEn) ? valueEn[index] : null), rank: priority(meal) }],
    )
    .sort((left, right) => left.rank - right.rank)
    .map((meal) => meal.label)
}

function routeNames(value: unknown, lang: Lang = "vi"): string[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((rawItem) => {
    const item = asObject(rawItem)
    return typeof item?.name === "string" ? [pick(lang, item.name, item.name_en)] : []
  })
}

const internationalDestinationHints: [string, string[]][] = [
  ["Bali", ["Bali"]],
  ["Thái Lan", ["Thailand", "Thái Lan", "Bangkok", "Chiang Mai", "Phuket"]],
  ["Campuchia", ["Cambodia", "Campuchia", "Siem Reap", "Phnom Penh"]],
  ["Lào", ["Laos", "Lào", "Vientiane", "Luang Prabang"]],
  ["Singapore", ["Singapore"]],
  ["Malaysia", ["Malaysia", "Kuala Lumpur", "Penang"]],
  ["Hàn Quốc", ["South Korea", "Hàn Quốc", "Seoul", "Jeju"]],
  ["Nhật Bản", ["Japan", "Nhật Bản", "Tokyo", "Kyoto", "Osaka", "Hokkaido"]],
  ["Trung Quốc", ["China", "Trung Quốc", "Beijing", "Shanghai"]],
  ["Sri Lanka", ["Sri Lanka", "Colombo", "Kandy"]],
  ["Indonesia", ["Indonesia", "Jakarta"]],
  ["Myanmar", ["Myanmar", "Yangon", "Bagan"]],
  ["Mông Cổ", ["Mongolia", "Mông Cổ", "Ulaanbaatar"]],
  ["Mỹ", ["USA", "United States", "United States of America", "Mỹ", "New York", "California"]],
  ["Pháp", ["France", "Pháp", "Paris"]],
  ["Đức", ["Germany", "Đức", "Berlin"]],
  ["Bỉ", ["Belgium", "Bỉ", "Brussels"]],
  ["Hà Lan", ["Netherlands", "The Netherlands", "Hà Lan", "Amsterdam"]],
]

function normalizeDestinationText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase()
}

function inferInternationalDestination(row: PublicTourCardRow): string {
  const source = normalizeDestinationText(
    [row.title, row.summary, ...routeNames(row.route)].join(" "),
  )
  return internationalDestinationHints.find(([, aliases]) =>
    aliases.some((alias) => source.includes(normalizeDestinationText(alias))),
  )?.[0] ?? "Khác"
}

function toRegionSlug(value: string): RegionSlug {
  return regionSlugMap[value] ?? "tay-nguyen"
}

function toTheme(value: string | null): Theme | null {
  const themes: Theme[] = [
    "trekking",
    "van-hoa",
    "thien-nhien",
    "phieu-luu",
    "am-thuc",
    "bien-dao",
  ]
  return value && themes.includes(value as Theme) ? (value as Theme) : null
}

function toDifficulty(value: string | null): Difficulty | null {
  return value === "de" || value === "vua" || value === "kho" ? value : null
}

function durationLabel(days: number, nights: number): string {
  return nights === 0
    ? translate("tour.duration.days", { days })
    : translate("tour.duration.daysAndNights", { days, nights })
}

function mapTour(row: PublicTourCardRow, coverPath: string | undefined, lang: Lang): Tour {
  const regionSlug = toRegionSlug(row.region_slug)
  const specialGroup =
    row.category_code === "cruise" ||
    row.category_code === "students" ||
    row.category_code === "veterans"
      ? row.category_code
      : null
  const category = specialGroup
    ? tourGroups[specialGroup].values[0]
    : row.category_code === "international"
      ? inferInternationalDestination(row)
      : regionName(regionSlug)

  const image = mediaUrl(coverPath ?? row.image_url) ?? ""

  return {
    id: row.id,
    slug: row.slug,
    title: pick(lang, row.title, row.title_en),
    regionSlug,
    tourGroup: specialGroup
      ? "special"
      : row.category_code === "international"
        ? "international"
        : "domestic",
    category,
    theme: toTheme(row.theme),
    durationDays: row.duration_days,
    get durationLabel() {
      return durationLabel(row.duration_days, row.duration_nights)
    },
    priceVnd: row.price_mode === "amount" ? row.card_price_vnd : null,
    difficulty: toDifficulty(row.difficulty),
    groupMax: row.group_max,
    departureMonths: numberArray(row.departure_months),
    image,
    blurb: pick(lang, row.summary, row.summary_en),
    highlights: pickArray(lang, row.highlights, row.highlights_en),
    impact: pick(lang, row.impact, row.impact_en),
    sortOrder: row.sort_order,
  }
}

function timeLabel(item: JsonObject, lang: Lang): string | null {
  const label = (pick(lang, typeof item.time_label === "string" ? item.time_label : "", item.time_label_en) ?? "").trim()
  if (label) return label

  const start = typeof item.start_time === "string" ? item.start_time.slice(0, 5) : ""
  const end = typeof item.end_time === "string" ? item.end_time.slice(0, 5) : ""
  if (start && end) return `${start}–${end}`
  if (start) return start
  if (end) return end
  return null
}

function itineraryBody(dayTitle: string, value: unknown, lang: Lang): string {
  if (!Array.isArray(value)) return ""

  return value
    .map((rawItem) => {
      const item = asObject(rawItem)
      if (!item) return ""

      const time = timeLabel(item, lang)
      const title = pick(lang, typeof item.title === "string" ? item.title : "", item.title_en).trim()
      const description = pick(
        lang,
        typeof item.description === "string" ? item.description : "",
        item.description_en,
      ).trim()
      const heading =
        !time && title === dayTitle
          ? ""
          : [time, title].filter(Boolean).join(" · ")
      return [heading, description].filter(Boolean).join("\n")
    })
    .filter(Boolean)
    .join("\n\n")
}

function mapItinerary(value: unknown, lang: Lang): TourItineraryDay[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((rawDay) => {
    const day = asObject(rawDay)
    if (!day || typeof day.day_number !== "number") return []

    const title = pick(lang, typeof day.title === "string" ? day.title : "", day.title_en)
    const items = Array.isArray(day.items)
      ? day.items.flatMap((rawItem) => {
          const item = asObject(rawItem)
          if (!item) return []

          return [
            {
              order: typeof item.order === "number" ? item.order : 0,
              startTime:
                typeof item.start_time === "string"
                  ? item.start_time.slice(0, 5)
                  : null,
              endTime:
                typeof item.end_time === "string"
                  ? item.end_time.slice(0, 5)
                  : null,
              timeLabel: timeLabel(item, lang),
              title: pick(lang, typeof item.title === "string" ? item.title : "", item.title_en),
              description: pick(
                lang,
                typeof item.description === "string" ? item.description : "",
                item.description_en,
              ),
              destination:
                typeof item.destination === "string"
                  ? pick(lang, item.destination, item.destination_en)
                  : null,
            },
          ]
        })
      : []

    return [
      {
        dayNumber: day.day_number,
        title,
        body: itineraryBody(title, day.items, lang),
        items,
        meals: mealArray(day.meals, lang, day.meals_en),
        overnightLocation:
          typeof day.overnight_destination === "string"
            ? pick(lang, day.overnight_destination, day.overnight_destination_en)
            : null,
        accommodationNotes:
          typeof day.accommodation_notes === "string"
            ? pick(lang, day.accommodation_notes, day.accommodation_notes_en)
            : null,
      },
    ]
  })
}

function childPolicyText(row: PublicTourDetailRow, lang: Lang): string | null {
  const ruleText = Array.isArray(row.child_price_rules)
    ? row.child_price_rules
        .map((rawRule) => {
          const rule = asObject(rawRule)
          if (!rule) return ""
          return typeof rule.description === "string"
            ? pick(lang, rule.description, rule.description_en)
            : ""
        })
        .filter(Boolean)
        .join("\n")
    : ""

  return [pick(lang, row.child_pricing_note, row.child_pricing_note_en), ruleText].filter(Boolean).join("\n") || null
}

function mapPriceOptions(value: unknown, lang: Lang): TourPriceOption[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((rawPrice) => {
    const price = asObject(rawPrice)
    if (!price) return []

    return [
      {
        amountVnd: typeof price.amount_vnd === "number" ? price.amount_vnd : null,
        priceBasis:
          price.price_basis === "per_group" ? "per_group" : "per_person",
        minGuests: typeof price.min_guests === "number" ? price.min_guests : null,
        maxGuests: typeof price.max_guests === "number" ? price.max_guests : null,
        validFrom:
          typeof price.valid_from === "string" ? price.valid_from : null,
        validUntil:
          typeof price.valid_until === "string" ? price.valid_until : null,
        conditionText:
          typeof price.condition_text === "string"
            ? pick(lang, price.condition_text, price.condition_text_en)
            : "",
        isCardPrice: price.is_card_price === true,
      },
    ]
  })
}

function mapTourDetails(
  row: PublicTourDetailRow,
  galleryImages: TourGalleryImage[],
  lang: Lang,
): TourDetails {
  return {
    ...mapTour(row, galleryImages.find((image) => image.path?.endsWith("/cover.webp"))?.path, lang),
    destinations: routeNames(row.route, lang),
    departureText: pick(lang, row.departure_text, row.departure_text_en),
    groupLabel: pick(lang, row.group_label, row.group_label_en),
    inclusions: pickArray(lang, row.included_services, row.included_services_en),
    exclusions: pickArray(lang, row.excluded_services, row.excluded_services_en),
    accommodationNotes: pick(lang, row.accommodation_notes, row.accommodation_notes_en),
    transportNotes: pick(lang, row.transport_notes, row.transport_notes_en),
    childPolicy: childPolicyText(row, lang),
    surchargePolicy: pick(lang, row.surcharge_policy, row.surcharge_policy_en),
    cancellationPolicy: pick(lang, row.cancellation_policy, row.cancellation_policy_en),
    itinerary: mapItinerary(row.itinerary, lang),
    priceOptions: mapPriceOptions(row.prices, lang),
    galleryImages,
  }
}

/** Load only records allowed by the normalized public card view. */
export async function loadPublishedTours(lang: Lang = getLang()): Promise<Tour[]> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.",
    )
  }

  const { data, error } = await supabase
    .from("tour_public_cards")
    .select("*")
    .order("sort_order", { ascending: true })

  if (error) throw error
  const rows = (data ?? []) as unknown as PublicTourCardRow[]
  if (rows.length === 0) return []

  const { data: imageRows, error: imageError } = await supabase
    .from("tour_images")
    .select("tour_id,path,sort,alt,alt_en,is_cover")
    .in("tour_id", rows.map((row) => row.id))
    .eq("is_cover", true)

  if (imageError) throw imageError
  const coverByTourId = new Map(
    ((imageRows ?? []) as PublicTourImageRow[]).map((image) => [
      image.tour_id,
      image.path,
    ]),
  )
  return rows.map((row) => mapTour(row, coverByTourId.get(row.id), lang))
}

/** Load one public tour from the normalized detail projection. */
export async function loadPublishedTourDetails(
  slug: string,
  lang: Lang = getLang(),
): Promise<TourDetails | null> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.",
    )
  }

  const { data, error } = await supabase
    .from("tour_public_details")
    .select("*")
    .eq("slug", slug)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  const row = data as unknown as PublicTourDetailRow
  const { data: imageRows, error: imageError } = await supabase
    .from("tour_images")
    .select("tour_id,path,sort,alt,alt_en,is_cover")
    .eq("tour_id", row.id)
    .order("sort", { ascending: true })

  if (imageError) throw imageError
  const records = (imageRows ?? []) as PublicTourImageRow[]
  const tourTitle = pick(lang, row.title, row.title_en)
  const galleryImages: TourGalleryImage[] = records.map((image) => ({
    src: mediaUrl(image.path),
    slug: row.slug,
    path: image.path,
    alt: pick(lang, image.alt, image.alt_en) ?? tourTitle,
  }))
  if (galleryImages.length === 0) {
    galleryImages.push({
      src: mediaUrl(row.image_url),
      slug: row.slug,
      path: row.image_url ?? undefined,
      alt: tourTitle,
    })
  }

  const tour = mapTourDetails(row, galleryImages, lang)
  const cover = records.find((image) => image.is_cover)
  if (cover) tour.image = mediaUrl(cover.path) ?? ""
  return tour
}
