import { Check, Minus } from "@phosphor-icons/react"
import type { TourDetails } from "@/data/toursRepository"
import { useT } from "@/i18n"

function ServiceList({
  title,
  items,
  included,
}: {
  title: string
  items: string[]
  included: boolean
}) {
  if (items.length === 0) return null
  const Icon = included ? Check : Minus

  return (
    <section>
      <h3 className="t-h3">
        {title}
      </h3>
      <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-base leading-[26px] text-body">
            <Icon
              size={18}
              aria-hidden="true"
              className={`mt-1 shrink-0 ${included ? "text-forest" : "text-subtle"}`}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Includes and exclusions shown as one combined service block. */
export default function PriceBlock({ tour }: { tour: TourDetails }) {
  const t = useT()
  if (tour.inclusions.length === 0 && tour.exclusions.length === 0) return null

  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-8">
      <ServiceList title={t("tour.price.included")} items={tour.inclusions} included />
      <ServiceList title={t("tour.price.excluded")} items={tour.exclusions} included={false} />
    </div>
  )
}
