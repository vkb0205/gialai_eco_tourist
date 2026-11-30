import { useEffect, useState } from "react"
import { regions } from "@/data/regions"
import type { RegionSlug } from "@/data/regions"
import { homepageImageByKey } from "@/data/homepageImages"
import { loadPublishedTours } from "@/data/toursRepository"
import { navigateTo } from "@/lib/useHashRoute"
import MediaImage from "@/lib/MediaImage"
import { useT, useLang } from "@/i18n"
import type { MessageKey } from "@/i18n"

function goRegion(event: { preventDefault(): void }, slug: RegionSlug) {
  event.preventDefault()
  navigateTo("/explore", `vung=${slug}`)
}

const otherRegionConfig: Record<
  string,
  {
    placeholderText: MessageKey
    placeholderBoxClass: string
    description: MessageKey
  }
> = {
  "mien-bac": {
    placeholderText: "home.regions.northPhoto",
    placeholderBoxClass: "bg-[#EAF4FF] border-[#1971C2]/40 text-[#1971C2]",
    description: "home.regions.northDescription",
  },
  "mien-trung": {
    placeholderText: "home.regions.centralPhoto",
    placeholderBoxClass: "bg-[#FFEDE5] border-[#C2410C]/40 text-[#C2410C]",
    description: "home.regions.centralDescription",
  },
  "mien-nam": {
    placeholderText: "home.regions.southPhoto",
    placeholderBoxClass: "bg-[#FFF4D6] border-[#B7791F]/40 text-[#8A5A00]",
    description: "home.regions.southDescription",
  },
}

export default function RegionExplorer() {
  const t = useT()
  const [counts, setCounts] = useState<Record<string, number>>({})

  const lang = useLang()
  useEffect(() => {
    let active = true
    loadPublishedTours(lang)
      .then((tours) => {
        if (!active) return
        const next: Record<string, number> = {}
        for (const tour of tours)
          next[tour.regionSlug] = (next[tour.regionSlug] ?? 0) + 1
        setCounts(next)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [lang])

  const count = (slug: string) =>
    counts[slug] !== undefined ? t("home.regions.tourCount", { count: counts[slug] }) : t("home.regions.viewTours")
  const [home, ...others] = regions

  return (
    <section
      aria-labelledby="region-title"
      className="page-container pb-16 lg:pb-24"
    >
      <p className="t-eyebrow !text-lake">{t("home.regions.eyebrow")}</p>
      <h2 id="region-title" className="t-h2 text-ink">
        {t("home.regions.heading")}
      </h2>

      <div className="mt-10 grid gap-6 lg:grid-cols-[616fr_632fr] lg:gap-8">
        {/* Tây Nguyên showcase card */}
        <a
          href={`#/explore?vung=${home.slug}`}
          onClick={(event) => goRegion(event, home.slug)}
          className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-[20px] bg-leaf shadow-card transition-shadow hover:shadow-search lg:min-h-[420px]"
        >
          <MediaImage
            src={homepageImageByKey.konPringVillage} slug="kon-pring-village"
            alt={t("home.regions.konPringAlt")}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {/* Desktop bottom overlay panel */}
          <div className="relative hidden bg-paper/95 p-6 lg:block lg:p-8">
            <p className="t-caption font-bold uppercase tracking-[0.8px] text-forest">
              {t("home.regions.homeLabel", { count: count(home.slug) })}
            </p>
            <h3 className="t-h3 mt-1 text-[32px] font-bold leading-[42px] text-ink">
              {home.name}
            </h3>
            <p className="t-body mt-1 text-base text-body">
              {home.characterisation}
            </p>
            <p className="mt-2 text-xs text-subtle">
              {t("home.regions.homePhotoCaption")}
            </p>
          </div>
          {/* Mobile bottom overlay panel */}
          <div className="relative bg-paper/95 p-4 lg:hidden">
            <h3 className="text-[24px] font-bold leading-[32px] text-ink">
              {home.name}
            </h3>
            <p className="mt-1 text-sm text-body">
              {count(home.slug)} · {t("home.regions.homeShort")}
            </p>
          </div>
        </a>

        {/* Desktop: 3 tinted horizontal cards */}
        <ul className="m-0 hidden list-none flex-col gap-4 p-0 lg:flex">
          {others.map((region) => {
            const conf = otherRegionConfig[region.slug]
            const description = conf ? t(conf.description) : region.characterisation
            return (
              <li key={region.slug} className="flex-1">
                <a
                  href={`#/explore?vung=${region.slug}`}
                  onClick={(event) => goRegion(event, region.slug)}
                  className="flex h-full min-h-[128px] items-center gap-6 rounded-[20px] bg-paper p-2 shadow-card transition-shadow hover:shadow-search"
                >
                  <MediaImage
                    src={region.image}
                    slug={region.slug}
                    alt={t("home.regions.photoOf", { region: region.name })}
                    className="h-[112px] w-[160px] shrink-0 rounded-photo object-cover"
                  />
                  <div className="min-w-0 flex-1 py-1">
                    <h3 className="text-[20px] font-bold leading-[28px] text-ink">
                      {region.name}
                    </h3>
                    <p className="mt-1 text-[15px] leading-[22px] text-subtle">
                      {description}
                    </p>
                  </div>
                  <span className="shrink-0 pr-6 text-right font-bold text-forest">
                    {count(region.slug)}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>

        {/* Mobile 390: row of 3 pills below Tây Nguyên */}
        <div className="grid grid-cols-3 gap-3 lg:hidden">
          {others.map((region) => (
            <a
              key={region.slug}
              href={`#/explore?vung=${region.slug}`}
              onClick={(event) => goRegion(event, region.slug)}
              className="flex min-h-[48px] items-center justify-center rounded-full border border-line bg-paper px-2 py-3 text-center text-sm font-semibold text-ink shadow-sm active:bg-leaf"
            >
              {region.name}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
