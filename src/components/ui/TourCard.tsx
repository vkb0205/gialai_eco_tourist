import { useState } from "react"
import { ArrowRight, Mountains } from "@phosphor-icons/react"
import { regionName } from "@/data/regions"
import type { Tour } from "@/data/tours"
import { navigateTo } from "@/lib/useHashRoute"
import { getLang, translate, useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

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

const tourTagKeys: Record<string, MessageKey> = {
  "pleiku-kon-tum-mang-den-3n2d-ghep-doan": "tour.card.tag.pleiku",
  "pleiku-kon-tum-mang-den-buon-ma-thuot-4n3d-ghep-doan": "tour.card.tag.fourDay",
  "hanoi-pleiku-mang-den-cot-moc-3n2d": "tour.card.tag.chuDangYa",
  "hanoi-pleiku-mang-den-cot-moc-kon-ka-kinh-4n3d": "tour.card.tag.k50",
  "buon-ma-thuot-buon-don-nui-da-voi-ho-lak-3n2d": "tour.card.tag.hoLak",
  "ha-noi-pleiku-mang-den-buon-ma-thuot-3n2d": "tour.card.tag.coffee",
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

const customChipBySlug: Record<
  string,
  { label: MessageKey; tone: "sunlight" | "sky" | "blush" }
> = {
  "pleiku-kon-tum-mang-den-3n2d-ghep-doan": {
    label: "tour.card.chip.konTumThreeDay",
    tone: "sunlight",
  },
  "pleiku-kon-tum-mang-den-buon-ma-thuot-4n3d-ghep-doan": {
    label: "tour.card.chip.konTumTwoDay",
    tone: "sunlight",
  },
  "hanoi-pleiku-mang-den-cot-moc-3n2d": {
    label: "tour.card.chip.giaLaiOneDay",
    tone: "sky",
  },
  "hanoi-pleiku-mang-den-cot-moc-kon-ka-kinh-4n3d": {
    label: "tour.card.chip.giaLaiTwoDay",
    tone: "sky",
  },
  "buon-ma-thuot-buon-don-nui-da-voi-ho-lak-3n2d": {
    label: "tour.card.chip.dakLakThreeDay",
    tone: "sky",
  },
  "ha-noi-pleiku-mang-den-buon-ma-thuot-3n2d": {
    label: "tour.card.chip.dakLakTwoDay",
    tone: "blush",
  },
}

export function getTourChip(
  tour: Tour,
  index = 0
): { label: string; toneClass: string; metaClass: string } {
  if (customChipBySlug[tour.slug]) {
    const chip = customChipBySlug[tour.slug]
    if (chip.tone === "sunlight") {
      return {
        label: translate(chip.label),
        toneClass: "bg-sunlight text-ink",
        metaClass: "text-forest",
      }
    }
    if (chip.tone === "blush") {
      return {
        label: translate(chip.label),
        toneClass: "bg-blush text-ink",
        metaClass: "text-clay",
      }
    }
    return {
      label: translate(chip.label),
      toneClass: "bg-sky text-ink",
      metaClass: "text-lake",
    }
  }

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

  const tone = index % 2 === 0 ? "sunlight" : "sky"
  return {
    label: `${location} · ${duration}`,
    toneClass: tone === "sunlight" ? "bg-sunlight text-ink" : "bg-sky text-ink",
    metaClass: tone === "sunlight" ? "text-forest" : "text-lake",
  }
}

/**
 * Tour card shared by Home and the Tours page. The whole card is one link
 * (stretched over the title); styling follows the v2 OpenPencil design.
 */
export default function TourCard({
  tour,
  index = 0,
  className = "",
}: {
  tour: Tour
  index?: number
  className?: string
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const t = useT()
  const query = `slug=${encodeURIComponent(tour.slug)}`
  const chipInfo = getTourChip(tour, index)
  const eyebrowText =
    (tourTagKeys[tour.slug] && t(tourTagKeys[tour.slug])) ??
    (tour.highlights[0] ? tour.highlights[0].toUpperCase() : tour.category.toUpperCase())
  const displayTitle = customDisplayTitleKeys[tour.slug]
    ? t(customDisplayTitleKeys[tour.slug])
    : cleanTitle(tour.title)
  const metaText =
    (tourMetaKeys[tour.slug] && t(tourMetaKeys[tour.slug])) ??
    [
      tour.groupMax ? t("tour.card.groupUpTo", { count: tour.groupMax }) : null,
      tour.highlights[1] ?? tour.highlights[0] ?? null,
    ]
      .filter(Boolean)
      .join(" · ")

  const placeholderText =
    tour.imagePlaceholder || (!tour.image ? tour.title : null)

  return (
    <article
      className={`group relative flex h-full flex-col rounded-card bg-paper p-2 shadow-card transition-shadow focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ink hover:shadow-search xl:h-[480px] ${className}`}
    >
      {placeholderText ? (
        <div className="flex aspect-[342/220] w-full flex-col items-center justify-center rounded-photo border border-clay/40 bg-sunlight p-4 text-center md:aspect-[384/216]">
          <p className="text-sm font-semibold leading-relaxed text-clay">
            {t("tour.card.imageCaption", { caption: placeholderText })}
          </p>
        </div>
      ) : imageFailed ? (
        <div className="flex aspect-[342/220] w-full items-center justify-center rounded-photo bg-leaf text-subtle md:aspect-[384/216]">
          <Mountains size={36} aria-hidden="true" />
          <span className="sr-only">{t("tour.card.imageUnavailable")}</span>
        </div>
      ) : (
        <img
          src={tour.image}
          alt={t("tour.card.sceneAlt", { title: displayTitle })}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="aspect-[342/220] w-full rounded-photo object-cover md:aspect-[384/216]"
        />
      )}
      <div className="flex flex-1 flex-col px-3 pb-4 pt-4 md:p-4">
        <div className="hidden md:block">
          <span
            className={`inline-flex h-8 min-w-[136px] items-center justify-center rounded-full px-3.5 text-[13px] font-bold ${chipInfo.toneClass}`}
          >
            {chipInfo.label}
          </span>
        </div>
        <p
          className={`m-0 mt-0 text-[11px] font-bold uppercase leading-4 tracking-[0.8px] md:mt-4 ${chipInfo.metaClass}`}
        >
          {eyebrowText}
        </p>
        <h3 className="t-h3 tour-card-title m-0 mt-1 min-h-[56px] line-clamp-2 text-ink md:mt-2 md:min-h-[60px]">
          <a
            href={`#/tour?${query}`}
            onClick={(event) => {
              event.preventDefault()
              navigateTo("/tour", query)
            }}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {displayTitle}
          </a>
        </h3>
        {metaText && (
          <p className="m-0 mt-2 text-[14px] leading-[21px] text-subtle md:mt-3 md:text-[13px] md:leading-[19px]">
            {metaText}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-[15px] md:pt-[19px]">
          <strong className="min-w-0 flex-1 break-words text-[17px] font-bold leading-snug text-ink md:text-base">
            {priceLabel(tour)}
          </strong>
          <span className="hidden w-24 shrink-0 items-center justify-end gap-1 whitespace-nowrap text-sm font-bold text-forest md:flex">
            {t("tour.card.viewTour")} <ArrowRight size={14} aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  )
}
