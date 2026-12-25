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

const descriptions: Partial<Record<RegionSlug, MessageKey>> = {
  "mien-bac": "home.regions.northDescription",
  "mien-trung": "home.regions.centralDescription",
  "mien-nam": "home.regions.southDescription",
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
    <section aria-labelledby="region-title" className="page-container pb-[72px] lg:pb-[120px]">
      <h2 id="region-title" className="t-h2">
        {t("home.regions.heading")}
      </h2>

      <div className="mt-7 grid gap-8 lg:mt-10 lg:grid-cols-12">
        <a
          href={`#/explore?vung=${home.slug}`}
          onClick={(event) => goRegion(event, home.slug)}
          className="group flex flex-col lg:col-span-7"
        >
          <div className="photo aspect-[4/3] lg:aspect-auto lg:min-h-[400px] lg:flex-1">
            <MediaImage
              src={homepageImageByKey.konPringVillage}
              slug="kon-pring-village"
              alt={t("home.regions.konPringAlt")}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-4">
            <h3 className="t-h3 group-hover:text-forest">{home.name}</h3>
            <span className="shrink-0 text-[15px] font-semibold text-forest">{count(home.slug)}</span>
          </div>
          <p className="t-body mt-1">{home.characterisation}</p>
          <p className="t-small mt-1">{t("home.regions.homePhotoCaption")}</p>
        </a>

        <ul className="m-0 flex list-none flex-col divide-y divide-line border-y border-line p-0 lg:col-span-5">
          {others.map((region) => {
            const description = descriptions[region.slug]
            return (
              <li key={region.slug} className="flex flex-1">
                <a
                  href={`#/explore?vung=${region.slug}`}
                  onClick={(event) => goRegion(event, region.slug)}
                  className="group flex w-full items-center gap-4 py-5 lg:gap-6"
                >
                  <div className="photo h-[72px] w-24 shrink-0 lg:h-[108px] lg:w-36">
                    <MediaImage
                      src={region.image}
                      slug={region.slug}
                      alt={t("home.regions.photoOf", { region: region.name })}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="t-h3 group-hover:text-forest">{region.name}</h3>
                      <span className="shrink-0 text-[15px] font-semibold text-forest">{count(region.slug)}</span>
                    </div>
                    <p className="t-small mt-1">{description ? t(description) : region.characterisation}</p>
                  </div>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
