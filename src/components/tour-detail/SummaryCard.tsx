import type { TourDetails } from "@/data/toursRepository"
import { priceLabel } from "@/components/ui/TourCard"
import { FORM_ID } from "@/components/services/ServiceForm"
import { navigateTo } from "@/lib/useHashRoute"
import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

/** Desktop facts and from-price card, sticky beside the tour content. */
export default function SummaryCard({ tour }: { tour: TourDetails }) {
  const t = useT()
  const facts: [MessageKey, string][] = []
  if (tour.durationLabel) facts.push(["tour.summary.duration", tour.durationLabel])
  if (tour.departureText) facts.push(["tour.summary.departure", tour.departureText])
  if (tour.groupLabel) facts.push(["tour.summary.groupSize", tour.groupLabel])
  else if (tour.groupMax) facts.push(["tour.summary.groupSize", t("tour.detail.groupMax", { count: tour.groupMax })])
  const difficulty =
    tour.difficulty === "de"
      ? "tour.summary.easy"
      : tour.difficulty === "vua"
        ? "tour.summary.moderate"
        : tour.difficulty === "kho"
          ? "tour.summary.challenging"
          : null
  if (difficulty) facts.push(["tour.summary.difficulty", t(difficulty)])
  if (tour.destinations.length > 0) facts.push(["tour.summary.destination", tour.destinations.join(" · ")])
  const enquiryQuery = new URLSearchParams({ service: "general", tour: tour.slug }).toString()

  return (
    <section aria-labelledby="tour-summary-title" className="hidden xl:block">
      <div className="sticky top-[104px] rounded-panel bg-paper p-6 shadow-card">
        <h2 id="tour-summary-title" className="m-0 font-display text-[22px] font-bold leading-[33px] text-ink">
          {t("tour.summary.title")}
        </h2>
        <p className="m-0 mt-2 font-display text-[22px] font-bold leading-9 text-ink">
          {priceLabel(tour)}
        </p>
        <p className="m-0 mt-1 text-[12px] leading-5 text-subtle">
          {t("tour.summary.priceNote")}
        </p>
        {facts.length > 0 && (
          <dl className="m-0 mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4">
            {facts.map(([label, value]) => (
              <div key={label} className={label === "tour.summary.destination" ? "col-span-2" : "min-w-0"}>
                <dt className="text-xs leading-5 text-subtle">{t(label)}</dt>
                <dd className="m-0 mt-0.5 break-words text-sm font-bold leading-5 text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <a
          href={`#/services?${enquiryQuery}`}
          onClick={(event) => {
            event.preventDefault()
            navigateTo("/services", enquiryQuery, { scrollTo: FORM_ID })
          }}
          className="mt-5 inline-flex min-h-14 w-full items-center justify-center rounded-button bg-forest px-5 text-[15px] font-bold text-paper transition-colors hover:bg-forest-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {t("common.sendEnquiry")}
        </a>
      </div>
    </section>
  )
}
