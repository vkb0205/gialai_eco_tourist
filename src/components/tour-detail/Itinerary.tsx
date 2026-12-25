import type { TourItineraryDay, TourItineraryItem } from "@/data/toursRepository"
import { useT } from "@/i18n"

const DAY_PART_KEYS: Record<string, "tour.itinerary.morning" | "tour.itinerary.noon" | "tour.itinerary.afternoon" | "tour.itinerary.evening"> = {
  Sáng: "tour.itinerary.morning",
  Trưa: "tour.itinerary.noon",
  Chiều: "tour.itinerary.afternoon",
  Tối: "tour.itinerary.evening",
}

function rowLabel(item: TourItineraryItem, t: ReturnType<typeof useT>): string {
  const candidate = item.timeLabel?.trim() ?? ""
  if (candidate in DAY_PART_KEYS) return t(DAY_PART_KEYS[candidate])
  if (item.title in DAY_PART_KEYS) return t(DAY_PART_KEYS[item.title])

  const hour = Number((item.startTime ?? "").slice(0, 2))
  if (Number.isFinite(hour) && item.startTime) {
    if (hour < 11) return t("tour.itinerary.morning")
    if (hour < 14) return t("tour.itinerary.noon")
    if (hour < 18) return t("tour.itinerary.afternoon")
    return t("tour.itinerary.evening")
  }

  return ""
}

/**
 * Imported itineraries often repeat the start of the description as the title
 * ("Đoàn dùng bữa tối…"). Show the title only when it says something new.
 */
function isRepeatedTitle(item: TourItineraryItem): boolean {
  const title = item.title.replace(/(…|\.\.\.)\s*$/, "").trim()
  return title !== "" && item.description.trim().startsWith(title)
}

function Day({ day }: { day: TourItineraryDay }) {
  const t = useT()
  const rows = day.items.filter((item) => item.title || item.description)

  return (
    <li className="grid gap-x-8 gap-y-1 py-8 first:pt-0 last:pb-0 md:grid-cols-[72px_minmax(0,1fr)] md:py-10">
      <p className="m-0 text-[15px] font-semibold leading-7 text-forest">
        {t("tour.itinerary.day", { day: day.dayNumber })}
      </p>
      <div className="min-w-0">
        <h3 className="t-h3">{day.title}</h3>

        {rows.length > 0 ? (
          <dl className="m-0 mt-5 grid gap-4">
            {rows.map((item) => {
              const label = rowLabel(item, t)
              const isSummary = item.title === day.title && !item.description
              if (isSummary) return null
              return (
                <div key={`${item.order}-${item.title}`} className="grid grid-cols-[56px_minmax(0,1fr)] gap-4">
                  <dt className="text-[14px] font-medium leading-[26px] text-subtle">{label}</dt>
                  <dd className="t-body m-0 whitespace-pre-line">
                    {item.title && item.title !== label && !isRepeatedTitle(item) && (
                      <strong className="font-semibold text-ink">{item.title}{item.description ? " " : ""}</strong>
                    )}
                    {item.description}
                    {item.destination && <span className="t-small mt-1 block">{item.destination}</span>}
                  </dd>
                </div>
              )
            })}
          </dl>
        ) : day.body ? (
          <p className="t-body mt-5 whitespace-pre-line">{day.body}</p>
        ) : null}

        {(day.meals.length > 0 || day.overnightLocation) && (
          <dl className="m-0 mt-6 grid gap-1 text-[15px] leading-6 text-body">
            {day.meals.length > 0 && (
              <div>
                <dt className="inline font-medium text-ink">{t("tour.itinerary.meals")}</dt>{" "}
                <dd className="m-0 inline">{day.meals.join(" · ")}</dd>
              </div>
            )}
            {day.overnightLocation && (
              <div>
                <dt className="inline font-medium text-ink">{t("tour.itinerary.overnight")}</dt>{" "}
                <dd className="m-0 inline">
                  {day.overnightLocation}
                  {day.accommodationNotes ? `. ${day.accommodationNotes}` : ""}
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </li>
  )
}

export default function Itinerary({ days }: { days: TourItineraryDay[] }) {
  return (
    <ol className="m-0 list-none divide-y divide-line p-0">
      {days.map((day) => <Day key={day.dayNumber} day={day} />)}
    </ol>
  )
}
