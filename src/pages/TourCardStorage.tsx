import { regionName } from "@/data/regions"
import type { Tour } from "@/data/tours"
import { navigateTo } from "@/lib/useHashRoute"
import { getLang, translate, useT } from "@/i18n"
import type { MessageKey } from "@/i18n"
import MediaImage from "@/lib/MediaImage"

export function tourDetailsHref(slug: string): string {
  return `#/tour?slug=${encodeURIComponent(slug)}`
}

const customPriceKeys: Record<string, MessageKey> = {
  "buon-ma-thuot-buon-don-nui-da-voi-ho-lak-3n2d": "tour.card.price.contact",
  "pleiku-kon-tum-mang-den-3n2d-ghep-doan": "tour.card.price.pleiku",
  "pleiku-kon-tum-mang-den-buon-ma-thuot-4n3d-ghep-doan": "tour.card.price.fourDay",
  "hanoi-pleiku-mang-den-cot-moc-3n2d": "tour.card.price.chuDangYa",
  "hanoi-pleiku-mang-den-cot-moc-kon-ka-kinh-4n3d": "tour.card.price.k50",
  "ha-noi-pleiku-mang-den-buon-ma-thuot-3n2d": "tour.card.price.coffee",
}

/** "From X ₫ per guest" (localised), or the contact-for-quote label when there is no price. */
export function priceLabel(tour: Tour): string {
  const custom = customPriceKeys[tour.slug]
  if (custom) return translate(custom)
  if (tour.priceVnd === null) return translate("tour.card.contactPrice")
  const grouped = Math.round(tour.priceVnd)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, getLang() === "en" ? "," : ".")
  return translate("tour.card.fromPrice", { price: grouped })
}

/** Remove parentheses around duration: "(3 ngày 2 đêm)" -> "3 ngày 2 đêm" */
export function cleanTitle(title: string): string {
  return title.replace(/\((\d+\s*ngày[^)]*)\)/gi, "$1").trim()
}

/** Drop "(3 ngày 2 đêm)" from the title when short form is needed. */
export function shortTitle(title: string): string {
  return title.replace(/\s*\(\s*\d+\s*ngày[^)]*\)\s*$/i, "").trim() || title
}

const tourMetaKeys: Record<string, MessageKey> = {
  "pleiku-kon-tum-mang-den-3n2d-ghep-doan": "tour.card.meta.pleiku",
  "pleiku-kon-tum-mang-den-buon-ma-thuot-4n3d-ghep-doan": "tour.card.meta.fourDay",
  "hanoi-pleiku-mang-den-cot-moc-3n2d": "tour.card.meta.chuDangYa",
  "hanoi-pleiku-mang-den-cot-moc-kon-ka-kinh-4n3d": "tour.card.meta.k50",
  "buon-ma-thuot-buon-don-nui-da-voi-ho-lak-3n2d": "tour.card.meta.hoLak",
  "ha-noi-pleiku-mang-den-buon-ma-thuot-3n2d": "tour.card.meta.coffee",
}

const customDisplayTitleKeys: Record<string, MessageKey> = {
  "pleiku-kon-tum-mang-den-3n2d-ghep-doan": "tour.card.title.pleiku",
  "pleiku-kon-tum-mang-den-buon-ma-thuot-4n3d-ghep-doan": "tour.card.title.fourDay",
  "hanoi-pleiku-mang-den-cot-moc-3n2d": "tour.card.title.chuDangYa",
  "hanoi-pleiku-mang-den-cot-moc-kon-ka-kinh-4n3d": "tour.card.title.k50",
  "buon-ma-thuot-buon-don-nui-da-voi-ho-lak-3n2d": "tour.card.title.hoLak",
  "ha-noi-pleiku-mang-den-buon-ma-thuot-3n2d": "tour.card.title.coffee",
}

const customChipBySlug: Record<string, MessageKey> = {
  "pleiku-kon-tum-mang-den-3n2d-ghep-doan": "tour.card.chip.konTumThreeDay",
  "pleiku-kon-tum-mang-den-buon-ma-thuot-4n3d-ghep-doan": "tour.card.chip.konTumTwoDay",
  "hanoi-pleiku-mang-den-cot-moc-3n2d": "tour.card.chip.giaLaiOneDay",
  "hanoi-pleiku-mang-den-cot-moc-kon-ka-kinh-4n3d": "tour.card.chip.giaLaiTwoDay",
  "buon-ma-thuot-buon-don-nui-da-voi-ho-lak-3n2d": "tour.card.chip.dakLakThreeDay",
  "ha-noi-pleiku-mang-den-buon-ma-thuot-3n2d": "tour.card.chip.dakLakTwoDay",
}

/** Place and length in one line, e.g. "Kon Tum · 3N2Đ". */
export function getTourChip(tour: Tour): string {
  const custom = customChipBySlug[tour.slug]
  if (custom) return translate(custom)

  // Automatic derivation for other tours
  let location = regionName(tour.regionSlug)
  const titleLower = tour.title.toLowerCase()
  if (titleLower.includes("măng đen") || titleLower.includes("kon tum")) {
    location = "Kon Tum"
  } else if (
    titleLower.includes("buôn ma thuột") ||
    titleLower.includes("hồ lắk") ||
    titleLower.includes("đắk lắk") ||
    titleLower.includes("buôn đôn")
  ) {
    location = "Đắk Lắk"
  } else if (
    titleLower.includes("pleiku") ||
    titleLower.includes("biển hồ") ||
    titleLower.includes("chư đăng ya") ||
    titleLower.includes("k50") ||
    titleLower.includes("gia lai")
  ) {
    location = "Gia Lai"
  }

  let duration = tour.durationLabel
  const match = tour.durationLabel.match(/(\d+)\s*(?:ngày|days?)(?:\s*·?\s*(\d+)\s*(?:đêm|nights?))?/)
  if (match) {
    const days = match[1]
    const nights = match[2]
    duration = nights
      ? translate("tour.card.chipDaysNights", { days, nights })
      : translate("tour.card.durationDaysOnly", { days })
  }

  return `${location} · ${duration}`
}

/**
 * Tour card shared by Home, the Tours page and "similar tours". No box: the
 * photo and the type carry it. The whole card is one link, stretched over the
 * title.
 */
export default function TourCard({ tour, className = "" }: { tour: Tour; className?: string }) {
  const t = useT()
  const query = `slug=${encodeURIComponent(tour.slug)}`
  const displayTitle = customDisplayTitleKeys[tour.slug]
    ? t(customDisplayTitleKeys[tour.slug])
    : cleanTitle(tour.title)
  const metaText = tourMetaKeys[tour.slug]
    ? t(tourMetaKeys[tour.slug])
    : [
        tour.groupMax ? t("tour.card.groupUpTo", { count: tour.groupMax }) : null,
        tour.highlights[1] ?? tour.highlights[0] ?? null,
      ]
        .filter(Boolean)
        .join(" · ")

  return (
    <article
      className={`group relative flex h-full flex-col rounded-photo focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ink ${className}`}
    >
      <div className="photo aspect-[4/3] w-full">
        <MediaImage
          src={tour.image}
          slug={tour.slug}
          alt={t("tour.card.imageAlt", { title: displayTitle })}
          loading="lazy"
          decoding="async"
        />
      </div>
      <p className="t-small mt-4">{getTourChip(tour)}</p>
      <h3 className="t-h3 mt-1 line-clamp-2">
        <a
          href={`#/tour?${query}`}
          onClick={(event) => {
            event.preventDefault()
            navigateTo("/tour", query)
          }}
          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:text-forest"
        >
          {displayTitle}
        </a>
      </h3>
      {metaText && <p className="t-small mt-1.5">{metaText}</p>}
      <p className="mt-3 text-base font-semibold leading-6 text-ink">{priceLabel(tour)}</p>
    </article>
  )
}
