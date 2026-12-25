import { useEffect, useState } from "react"
import { loadPublishedTours } from "@/data/toursRepository"
import type { Tour } from "@/data/tours"
import TourCard from "@/pages/TourCardStorage"
import { useT, useLang } from "@/i18n"

/** Other published tours from the same region, using the shared tour card. */
export default function SimilarTours({ tour, region }: { tour: Tour; region: string }) {
  const t = useT()
  const [similar, setSimilar] = useState<Tour[]>([])

  const lang = useLang()
  useEffect(() => {
    let active = true
    loadPublishedTours(lang)
      .then((all) => {
        if (!active) return
        setSimilar(
          all
            .filter((t) => t.slug !== tour.slug && t.regionSlug === tour.regionSlug)
            .slice(0, 3),
        )
      })
      .catch(() => {
        if (active) setSimilar([])
      })
    return () => {
      active = false
    }
  }, [tour.slug, tour.regionSlug, lang])

  if (similar.length === 0) return null

  return (
    <section id="tour-tuong-tu" aria-labelledby="tour-tuong-tu-title" className="mt-[72px] scroll-mt-40 border-t border-line pt-12 lg:mt-[120px] lg:pt-16">
      <h2 id="tour-tuong-tu-title" className="t-h2">
        {t("tour.similar.sameRegion", { region })}
      </h2>
      <ul className="m-0 mt-7 grid list-none gap-x-6 gap-y-12 p-0 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3">
        {similar.map((item) => (
          <li key={item.slug}>
            <TourCard tour={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}
