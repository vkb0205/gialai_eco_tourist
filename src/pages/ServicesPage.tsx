import { useEffect, useState } from "react"
import ServiceForm, { FORM_ID } from "@/components/services/ServiceForm"
import type { FormService } from "@/components/services/ServiceForm"
import { loadPublishedTourDetails } from "@/data/toursRepository"
import { contacts } from "@/data/contacts"
import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

type PickerKey = "car" | "visa" | "flight"
type ServiceFilterKey = "all" | "transport" | "documents" | "air"

type ServiceCard = {
  key: PickerKey
  filterKey: Exclude<ServiceFilterKey, "all">
  label: MessageKey
  eyebrow: MessageKey
  title: MessageKey
  summary: MessageKey
  perks: MessageKey
  tone: string
  eyebrowTone: string
}

const serviceCards: ServiceCard[] = [
  {
    key: "car",
    filterKey: "transport",
    label: "services.kind.car",
    eyebrow: "services.kind.carEyebrow",
    title: "services.kind.carTitle",
    summary: "services.kind.carSummary",
    perks: "services.kind.carPerks",
    tone: "bg-leaf",
    eyebrowTone: "text-forest",
  },
  {
    key: "visa",
    filterKey: "documents",
    label: "services.kind.visaTitle",
    eyebrow: "services.kind.visaEyebrow",
    title: "services.kind.visaTitle",
    summary: "services.kind.visaSummary",
    perks: "services.kind.visaPerks",
    tone: "bg-sky",
    eyebrowTone: "text-forest",
  },
  {
    key: "flight",
    filterKey: "air",
    label: "services.kind.flight",
    eyebrow: "services.kind.flight",
    title: "services.kind.flightTitle",
    summary: "services.kind.flightSummary",
    perks: "services.kind.flightPerks",
    tone: "bg-blush",
    eyebrowTone: "text-lake",
  },
]

const serviceFilters: { key: ServiceFilterKey; label: MessageKey }[] = [
  { key: "all", label: "explore.filters.all" },
  { key: "transport", label: "services.kind.carEyebrow" },
  { key: "documents", label: "services.kind.visaEyebrow" },
  { key: "air", label: "services.kind.flight" },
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
  const [activeFilter, setActiveFilter] = useState<ServiceFilterKey>("all")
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

  const visibleServiceCards =
    activeFilter === "all"
      ? serviceCards
      : serviceCards.filter((card) => card.filterKey === activeFilter)

  return (
    <div className="bg-air pb-24 pt-[104px] text-ink lg:pt-[128px]">
      <div className="page-container">
        <nav aria-label={t("services.breadcrumbAria")} className="text-[14px] leading-[21px] text-subtle">
          <a href="#/" className="hover:text-forest">{t("services.home")}</a>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{t("services.breadcrumb")}</span>
        </nav>

        <h1 className="m-0 mt-[19px] text-[32px] font-semibold leading-[40px] tracking-[-0.02em] lg:text-[48px] lg:leading-[56px] lg:tracking-[-1px]">
          {t("services.title")}
        </h1>
        <p className="m-0 mt-4 max-w-[680px] text-base leading-[26px] text-body">
          {t("services.intro")}
        </p>

        <div role="group" aria-label={t("services.filterAria")} className="mt-1 flex flex-wrap gap-2">
          {serviceFilters.map((filter) => {
            const selected = filter.key === activeFilter
            return (
              <button
                key={filter.key}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveFilter(filter.key)}
                className={`min-h-11 rounded-button px-5 text-[14px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                  selected
                    ? "bg-forest text-paper"
                    : "border border-line bg-paper text-ink hover:border-forest"
                }`}
              >
                {t(filter.label)}
              </button>
            )
          })}
        </div>

        <ul className="m-0 mt-0 grid list-none gap-4 p-0 md:grid-cols-2 md:gap-6 xl:grid-cols-3 xl:gap-8">
          {visibleServiceCards.map((card) => {
            const selected = card.key === activeKey
            return (
              <li key={card.key} className="flex">
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => choose(card.key, true)}
                  className={`relative flex w-full flex-col items-start rounded-panel border p-6 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 xl:h-[232px] xl:p-8 ${
                    selected ? "border-2 border-forest" : "border-line hover:border-forest"
                  } ${card.tone}`}
                >
                  {card.key === "flight" ? (
                    <span aria-hidden="true" className="absolute left-8 top-4 h-1 w-12 rounded-accent bg-coral" />
                  ) : null}
                  <span className={`text-[13px] font-bold leading-[19px] uppercase tracking-[0.8px] ${card.eyebrowTone}`}>
                    {selected ? t("services.selected") : t(card.eyebrow)}
                  </span>
                  <span className="mt-1 text-[24px] font-semibold leading-8 xl:text-[28px] xl:leading-[41px]">
                    {t(card.title)}
                  </span>
                  <span className="mt-1 text-[15px] leading-6 text-body">{t(card.summary)}</span>
                  <span className="mt-6 text-[14px] font-semibold leading-[21px] text-forest">
                    {t(card.perks)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        <div className="mt-10 grid items-start gap-6 md:mt-12 xl:mt-16 xl:grid-cols-[minmax(0,1fr)_392px] xl:gap-8">
          <section
            id={FORM_ID}
            aria-labelledby="form-title"
            className="flex flex-col scroll-mt-28 rounded-form bg-paper p-6 md:p-8 xl:h-[1304px] xl:px-10 xl:pb-12 xl:pt-10"
          >
            <h2 id="form-title" className="m-0 text-[28px] font-semibold leading-9 tracking-[-0.01em] xl:text-[32px] xl:leading-[42px]">
              {t("services.submit")}
            </h2>
            <p className="m-0 text-[15px] leading-[22px] text-subtle">
              {t("services.requiredNote")}
            </p>

            <fieldset className="m-0 mt-6 border-0 p-0">
              <legend className="mb-2 p-0 text-[15px] font-semibold leading-[22px]">
                {t("services.serviceLabel")} <span aria-hidden="true">*</span>
              </legend>
              <div className="grid h-14 grid-cols-3 rounded-service-picker bg-sunlight p-1">
                {serviceCards.map((card) => {
                  const selected = card.key === activeKey
                  return (
                    <button
                      key={card.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => choose(card.key)}
                      className={`min-h-12 min-w-0 rounded-button px-1 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-2 sm:text-base ${
                        selected
                          ? "bg-forest font-bold text-paper"
                          : "font-semibold text-ink hover:bg-paper"
                      }`}
                    >
                      {t(card.label)}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <div className="mt-8 flex flex-1 flex-col">
            <ServiceForm serviceKey={activeKey} tourSlug={parsed.tour} tourTitle={tourTitle} />
            </div>
          </section>

          <aside aria-label={t("services.quickHelpAria")} className="grid gap-6">
            <section className="rounded-form bg-sky p-6 md:p-8 xl:min-h-[440px]">
              <h2 className="m-0 text-[24px] font-semibold leading-8 xl:text-[28px] xl:leading-9">
                {t("services.urgentTitle")}
              </h2>
              <p className="m-0 mt-5 text-[15px] leading-6 text-body">
                {t("services.urgentDescription")}
              </p>
              <div className="mt-9 grid gap-3">
                <a
                  href="https://zalo.me/02693760898"
                  className="btn-primary min-h-14 text-base"
                >
                  {t("services.zalo")}
                </a>
                {contacts.map((contact) => (
                <a
                  key={contact.tel}
                  href={contact.tel}
                  className="flex min-h-14 items-center justify-center gap-2 rounded-button bg-sunflower font-bold text-ink transition-colors hover:bg-sunflower/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {t("common.callContact", { name: contact.name, phone: contact.phone })}
                </a>
                ))}
              </div>
            </section>

            <section className="rounded-form bg-paper p-6 md:p-8 xl:min-h-[232px]">
              <h2 className="m-0 text-[18px] font-semibold leading-[27px]">{t("services.commitmentTitle")}</h2>
              <ul className="m-0 mt-4 grid list-none p-0 text-[15px] leading-[34px] text-body">
                {(["services.commitment.clearPlan", "services.commitment.sameDay", "services.commitment.privacy"] as const).map((key) => (
                  <li key={key} className="flex min-h-[34px] items-center gap-2">
                    <span aria-hidden="true">✓</span>{t(key)}
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
