import { useEffect, useState } from "react"
import { Check } from "@phosphor-icons/react"
import ServiceForm, { FORM_ID } from "@/components/services/ServiceForm"
import type { FormService } from "@/components/services/ServiceForm"
import { loadPublishedTourDetails } from "@/data/toursRepository"
import ContactList from "@/components/ui/ContactList"
import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

type PickerKey = "car" | "visa" | "flight"

type ServiceCard = {
  key: PickerKey
  label: MessageKey
  title: MessageKey
  summary: MessageKey
  perks: MessageKey
}

const serviceCards: ServiceCard[] = [
  {
    key: "car",
    label: "services.kind.car",
    title: "services.kind.carTitle",
    summary: "services.kind.carSummary",
    perks: "services.kind.carPerks",
  },
  {
    key: "visa",
    label: "services.kind.visaTitle",
    title: "services.kind.visaTitle",
    summary: "services.kind.visaSummary",
    perks: "services.kind.visaPerks",
  },
  {
    key: "flight",
    label: "services.kind.flight",
    title: "services.kind.flightTitle",
    summary: "services.kind.flightSummary",
    perks: "services.kind.flightPerks",
  },
]

function parseQuery(query: string): { key: FormService; tour: string } {
  const params = new URLSearchParams(query)
  const raw = params.get("service") ?? params.get("dichvu")
  let key: FormService = "car"
  if (raw === "visa") key = "visa"
  else if (raw === "flight" || raw === "ve-may-bay") key = "flight"
  else if (raw === "general") key = "general"
  return { key, tour: params.get("tour") ?? "" }
}

function scrollToForm() {
  document.getElementById(FORM_ID)?.scrollIntoView({ block: "start", behavior: "smooth" })
}

export default function ServicesPage({ query = "" }: { query?: string }) {
  const t = useT()
  const parsed = parseQuery(query)
  const [activeKey, setActiveKey] = useState<FormService>(parsed.key)
  const [tourTitle, setTourTitle] = useState("")

  useEffect(() => {
    setActiveKey(parsed.key)
  }, [parsed.key])

  useEffect(() => {
    setTourTitle("")
    if (!parsed.tour) return
    let cancelled = false
    loadPublishedTourDetails(parsed.tour)
      .then((tour) => {
        if (!cancelled) setTourTitle(tour?.title ?? "")
      })
      .catch(() => {
        // Without the title the form simply opens with an empty details field.
      })
    return () => {
      cancelled = true
    }
  }, [parsed.tour])

  const choose = (key: PickerKey, scroll = false) => {
    setActiveKey(key)
    if (scroll) scrollToForm()
  }

  return (
    <div className="page-container page-top pb-24">
      <nav aria-label={t("services.breadcrumbAria")} className="crumbs">
        <a href="#/">{t("services.home")}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{t("services.breadcrumb")}</span>
      </nav>
      <h1 className="t-h1 mt-1">{t("services.title")}</h1>
      <p className="t-lead mt-4">{t("services.intro")}</p>

      <ul className="m-0 mt-8 grid list-none gap-3 p-0 md:grid-cols-3 md:gap-4 lg:mt-12">
        {serviceCards.map((card) => {
          const selected = card.key === activeKey
          return (
            <li key={card.key} className="flex">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => choose(card.key, true)}
                className={`flex w-full flex-col items-start rounded-panel border p-5 text-left transition-colors lg:p-7 ${
                  selected ? "border-forest bg-leaf" : "border-line bg-paper hover:border-ink"
                }`}
              >
                <span className="t-h3">{t(card.title)}</span>
                <span className="mt-2 text-[15px] leading-6 text-body">{t(card.summary)}</span>
                <span className="mt-auto pt-4 text-[14px] leading-[22px] text-subtle">{t(card.perks)}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-16 grid items-start gap-16 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-24">
        <section id={FORM_ID} aria-labelledby="form-title" className="relative scroll-mt-28">
          <h2 id="form-title" className="t-h2">
            {t("services.submit")}
          </h2>
          <p className="t-small mt-2">{t("services.requiredNote")}</p>

          <fieldset className="m-0 mt-8 border-0 p-0">
            <legend className="mb-2 p-0 text-[14px] font-medium leading-[22px] text-ink">
              {t("services.serviceLabel")} <span aria-hidden="true">*</span>
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {serviceCards.map((card) => (
                <button
                  key={card.key}
                  type="button"
                  aria-pressed={card.key === activeKey}
                  onClick={() => choose(card.key)}
                  className="chip min-h-13 min-w-0 justify-center !whitespace-normal !px-2 max-sm:text-[14px] max-sm:leading-5"
                >
                  {t(card.label)}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-7">
            <ServiceForm serviceKey={activeKey} tourSlug={parsed.tour} tourTitle={tourTitle} />
          </div>
        </section>

        <aside aria-label={t("services.quickHelpAria")} className="grid gap-10 lg:sticky lg:top-[calc(var(--bar-min)+32px)]">
          <section>
            <h2 className="t-h3">{t("services.urgentTitle")}</h2>
            <p className="t-body mt-2">{t("services.urgentDescription")}</p>
            <div className="mt-5">
              <ContactList zaloLabel="services.zalo" />
            </div>
          </section>

          <section className="border-t border-line pt-8">
            <h2 className="t-h3">{t("services.commitmentTitle")}</h2>
            <ul className="m-0 mt-4 grid list-none gap-3 p-0 text-[15px] leading-6 text-body">
              {(["services.commitment.clearPlan", "services.commitment.sameDay", "services.commitment.privacy"] as const).map((key) => (
                <li key={key} className="flex gap-3">
                  <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-forest" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}
