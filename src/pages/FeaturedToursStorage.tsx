import { useEffect, useState } from "react"
import { loadPublishedTours } from "@/data/toursRepository"
import TourCardSkeleton from "@/components/explore/TourCardSkeleton"
import TourCard from "@/pages/TourCardStorage"
import type { Tour } from "@/data/tours"
import { navigateTo } from "@/lib/useHashRoute"
import { useT, useLang } from "@/i18n"

const preferredSlugs = [
  "pleiku-kon-tum-mang-den-3n2d-ghep-doan",
  "pleiku-kon-tum-mang-den-buon-ma-thuot-4n3d-ghep-doan",
  "hanoi-pleiku-mang-den-cot-moc-3n2d",
  "hanoi-pleiku-mang-den-cot-moc-kon-ka-kinh-4n3d",
  "buon-ma-thuot-buon-don-nui-da-voi-ho-lak-3n2d",
  "ha-noi-pleiku-mang-den-buon-ma-thuot-3n2d",
]

/** Sort so the design's 6 showcase tours appear in exact order, followed by other distinct tours */
function sortFeatured(tours: Tour[]): Tour[] {
  const map = new Map<string, Tour>()
  for (const t of tours) map.set(t.slug, t)

  const showcase: Tour[] = []
  for (const slug of preferredSlugs) {
    const t = map.get(slug)
    if (t) {
      showcase.push(t)
      map.delete(slug)
    }
  }

  // Then add remaining varied tours
  const seenImages = new Set(showcase.map((t) => t.image))
  const rest: Tour[] = []
  for (const t of map.values()) {
    if (!seenImages.has(t.image)) {
      seenImages.add(t.image)
      rest.push(t)
    }
  }

  return [...showcase, ...rest].slice(0, 6)
}

export default function FeaturedTours() {
  const t = useT()
  const [tours, setTours] = useState<Tour[]>([])
  const [total, setTotal] = useState(0)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")

  const lang = useLang()
  useEffect(() => {
    let active = true
    loadPublishedTours(lang)
      .then((next) => {
        if (!active) return
        setTours(sortFeatured(next))
        setTotal(next.length)
        setState("ready")
      })
      .catch(() => {
        if (active) setState("error")
      })
    return () => {
      active = false
    }
  }, [lang])

  const viewAll = (className: string) => (
    <a
      href="#/explore"
      onClick={(event) => {
        event.preventDefault()
        navigateTo("/explore")
      }}
      className={className}
    >
      {total > 0 ? t("home.featured.viewAll", { count: total }) : t("home.featured.viewAllEmpty")}
    </a>
  )

  return (
    <section id="experiences" aria-labelledby="featured-title" className="section page-container">
      <div className="flex items-end justify-between gap-6">
        <h2 id="featured-title" className="t-h2">
          {t("home.featured.heading")}
        </h2>
        {viewAll("text-link hidden shrink-0 md:inline-flex")}
      </div>

      {state === "loading" && (
        <div role="status" className="mt-7 lg:mt-10">
          <span className="sr-only">{t("home.featured.loading")}</span>
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <TourCardSkeleton key={index} />
            ))}
          </div>
        </div>
      )}
      {state === "error" && (
        <p role="alert" className="t-body mt-7 lg:mt-10">
          {t("home.featured.error")}
        </p>
      )}
      {state === "ready" && (
        <>
          {/* Phones swipe through the row; the cut-off card shows there is more. */}
          <ul className="scrollbar-hide relative -mx-5 mt-7 flex list-none snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 py-1 md:mx-0 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-12 md:overflow-visible md:p-0 lg:mt-10 lg:grid-cols-3">
            {tours.map((tour) => (
              <li key={tour.id} className="w-[78%] shrink-0 snap-start md:w-auto">
                <TourCard tour={tour} />
              </li>
            ))}
          </ul>
          {viewAll("btn-outline mt-8 flex md:hidden")}
        </>
      )}
    </section>
  )
}
