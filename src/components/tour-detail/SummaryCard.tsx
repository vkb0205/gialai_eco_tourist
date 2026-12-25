import type { TourDetails } from "@/data/toursRepository"
import ContactList from "@/components/ui/ContactList"
import { priceLabel } from "@/pages/TourCardStorage"
import { FORM_ID } from "@/components/services/ServiceForm"
import { navigateTo } from "@/lib/useHashRoute"
import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

/** Price, facts and every way to ask about the tour, in one panel. */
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
    <section aria-labelledby="tour-summary-title" className="rounded-panel border border-line p-5 md:p-7">
      <h2 id="tour-summary-title" className="sr-only">
        {t("tour.summary.title")}
      </h2>
      <p className="m-0 text-[22px] font-semibold leading-8 tracking-[-0.01em] text-ink">{priceLabel(tour)}</p>
      <p className="t-small mt-1">{t("tour.summary.priceNote")}</p>
      {facts.length > 0 && (
        <dl className="m-0 mt-5 grid gap-3 border-t border-line pt-5">
          {facts.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 text-[15px] leading-6">
              <dt className="text-subtle">{t(label)}</dt>
              <dd className="m-0 break-words font-medium text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-6">
        <ContactList zaloLabel="tour.detail.zaloSchedule">
          <a
            href={`#/services?${enquiryQuery}`}
            onClick={(event) => {
              event.preventDefault()
              navigateTo("/services", enquiryQuery, { scrollTo: FORM_ID })
            }}
            className="btn-outline"
          >
            {t("common.sendEnquiry")}
          </a>
        </ContactList>
      </div>
    </section>
  )
}
