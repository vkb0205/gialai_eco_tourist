import { useEffect, useId, useState } from "react"
import { ArrowLeft } from "@phosphor-icons/react"
import { regionName } from "@/data/regions"
import {
  loadPublishedTourDetails,
  type TourDetails,
} from "@/data/toursRepository"
import ContactDock from "@/components/ui/ContactDock"
import TourGallery from "@/lib/TourGallery"
import SectionTabs, { type SectionTab } from "@/components/tour-detail/SectionTabs"
import SummaryCard from "@/components/tour-detail/SummaryCard"
import Itinerary from "@/components/tour-detail/Itinerary"
import PriceBlock from "@/components/tour-detail/PriceBlock"
import PolicyAccordion, { type PolicyItem } from "@/components/tour-detail/PolicyAccordion"
import SimilarTours from "@/pages/SimilarToursStorage"
import { navigateTo } from "@/lib/useHashRoute"
import { useT, useLang } from "@/i18n"

const COLLAPSE_AT = 280

function mobileTitle(title: string) {
  return title
    .replace(/\s*\(\s*\d+\s*ngày[^)]*\)\s*$/i, "")
    .replace(/\s+\d+\s*ngày(?:\s*\d+\s*đêm)?\s*$/i, "")
    .trim()
    // Keep each place name whole when the title wraps ("Kon Tum", "Măng Đen").
    .split(/\s*[–—]\s*/)
    .map((place) => place.replace(/ /g, "\u00a0"))
    .join("\u00a0· ")
}

function ReadMore({ text }: { text: string }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const id = useId()
  const long = text.length > COLLAPSE_AT

  return (
    <div>
      <p id={id} className={`t-lead whitespace-pre-line ${long && !open ? "line-clamp-4" : ""}`}>
        {text}
      </p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={id}
          className="text-link mt-2"
        >
          {open ? t("tour.detail.collapse") : t("tour.detail.expand")}
        </button>
      )}
    </div>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-14">
      <h2 id={`${id}-title`} className="t-h2">
        {title}
      </h2>
      <div className="mt-6 lg:mt-8">{children}</div>
    </section>
  )
}

function Highlights({ items }: { items: string[] }) {
  if (items.length === 0) return null

  return (
    <ul className="m-0 mt-8 grid list-none gap-x-8 p-0 md:grid-cols-2">
      {items.slice(0, 4).map((item) => (
        <li key={item} className="border-t border-line py-3.5 text-base font-medium leading-[26px] text-ink">
          {item}
        </li>
      ))}
    </ul>
  )
}

function TourFAQ() {
  const t = useT()
  const questions = [
    ["tour.detail.onlinePayment", "tour.detail.paymentAnswer"],
    ["tour.detail.privateGroupQuestion", "tour.detail.privateGroupAnswer"],
    ["tour.detail.gongScheduleQuestion", "tour.detail.gongScheduleAnswer"],
  ] as const
  return (
    <Section id="faq" title={t("tour.detail.faq")}>
      <dl className="m-0 grid gap-6">
        {questions.map(([question, answer]) => (
          <div key={question}>
            <dt className="text-base font-semibold leading-[26px] text-ink">{t(question)}</dt>
            <dd className="t-body m-0 mt-1">{t(answer)}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

function TourDetailsContent({ tour }: { tour: TourDetails }) {
  const t = useT()
  const region = regionName(tour.regionSlug)
  const title = mobileTitle(tour.title)
  const images = tour.galleryImages.length
    ? tour.galleryImages
    : [{ src: null, slug: tour.slug, alt: title }]

  const policies: PolicyItem[] = [
    { title: t("tour.detail.cancelPolicy"), body: tour.cancellationPolicy ?? "" },
    { title: t("tour.detail.childPolicy"), body: tour.childPolicy ?? "" },
    { title: t("tour.detail.surchargePolicy"), body: tour.surchargePolicy ?? "" },
    { title: t("tour.detail.accommodation"), body: tour.accommodationNotes ?? "" },
    { title: t("tour.detail.transport"), body: tour.transportNotes ?? "" },
  ].filter((policy) => policy.body.trim())

  const hasItinerary = tour.itinerary.length > 0
  const hasOverview = Boolean(tour.blurb.trim() || tour.highlights.length > 0)
  const desktopTabs: SectionTab[] = [
    ...(hasOverview ? [{ id: "gioi-thieu", label: t("tour.detail.overview") }] : []),
    ...(hasItinerary ? [{ id: "lich-trinh", label: t("tour.detail.itinerary") }] : []),
    ...(tour.inclusions.length > 0 || tour.exclusions.length > 0
      ? [{ id: "bao-gom", label: t("tour.detail.inclusionsTab") }]
      : []),
    ...(policies.length > 0 ? [{ id: "chinh-sach", label: t("tour.detail.policiesTab") }] : []),
    { id: "faq", label: t("tour.detail.faq") },
  ]
  const mobileTabs = desktopTabs
    .filter((tab) => ["gioi-thieu", "lich-trinh", "chinh-sach"].includes(tab.id))
    .map((tab) => tab.id === "chinh-sach" ? { ...tab, label: t("tour.detail.policiesShort") } : tab)
  const groupMeta = tour.groupLabel
    ? tour.groupMax
      ? t("tour.detail.groupMeta", { label: tour.groupLabel, count: tour.groupMax })
      : tour.groupLabel
    : tour.groupMax
      ? t("tour.detail.groupMax", { count: tour.groupMax })
      : null
  // Some tours' departure text already opens with "Khởi hành", so the prefix would repeat.
  const departure = !tour.departureText
    ? null
    : /^khởi hành/i.test(tour.departureText)
      ? tour.departureText
      : t("tour.detail.departure", { departure: tour.departureText })
  const meta = [
    tour.durationLabel,
    groupMeta,
    departure,
  ].filter(Boolean)

  return (
    <article className="page-container page-top pb-24">
      <header>
        <nav aria-label={t("services.breadcrumbAria")} className="crumbs">
          <a href="#/">{t("tour.detail.home")}</a>
          <span aria-hidden="true">/</span>
          <a href="#/explore">{t("tour.detail.explore")}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{region}</span>
        </nav>
        <h1 className="t-h1 mt-1">
          <span className="hidden md:inline">{tour.title}</span>
          <span className="md:hidden">{title}</span>
        </h1>
        <p className="t-body mt-3">{meta.join(" · ")}</p>
      </header>

      <div className="mt-6 lg:mt-10">
        <TourGallery images={images} destinations={tour.destinations} />
      </div>

      <div className="mt-8 grid gap-12 lg:mt-12 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-20">
        {/* Phones read the price and contact panel straight after the photos. */}
        <aside aria-label={t("tour.detail.infoAndSupportAria")} className="xl:order-2">
          <div className="xl:sticky xl:top-[calc(var(--bar-min)+32px)]">
            <SummaryCard tour={tour} />
          </div>
        </aside>

        <div className="min-w-0">
          {desktopTabs.length > 0 && <SectionTabs tabs={desktopTabs} mobileTabs={mobileTabs} />}

          <div className="mt-10 grid gap-16 lg:mt-12 lg:gap-20">
            {hasOverview && (
              <Section
                id="gioi-thieu"
                title={tour.slug === "pleiku-kon-tum-mang-den-3n2d-ghep-doan" ? t("tour.detail.overviewTitle") : t("tour.detail.overview")}
              >
                <ReadMore text={tour.blurb} />
                <Highlights items={tour.highlights} />
              </Section>
            )}

            {hasItinerary && (
              <Section id="lich-trinh" title={t("tour.detail.itinerary")}>
                <Itinerary days={tour.itinerary} />
              </Section>
            )}

            {(tour.inclusions.length > 0 || tour.exclusions.length > 0) && (
              <Section id="bao-gom" title={t("tour.detail.inclusionsEyebrow")}>
                <PriceBlock tour={tour} />
              </Section>
            )}

            {policies.length > 0 && (
              <Section id="chinh-sach" title={t("tour.detail.policyEyebrow")}>
                <PolicyAccordion items={policies} />
              </Section>
            )}

            <TourFAQ />
          </div>
        </div>
      </div>

      <SimilarTours tour={tour} region={region} />
    </article>
  )
}

export default function TourDetailsPage({ query }: { query: string }) {
  const t = useT()
  const slug = new URLSearchParams(query).get("slug")?.trim() ?? ""
  const [tour, setTour] = useState<TourDetails | null>(null)
  const [loading, setLoading] = useState(Boolean(slug))
  const [error, setError] = useState(false)

  const lang = useLang()
  useEffect(() => {
    if (!slug) {
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    loadPublishedTourDetails(slug, lang)
      .then((nextTour) => {
        if (!active) return
        setTour(nextTour)
        setError(false)
      })
      .catch(() => {
        if (active) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug, lang])

  if (!slug || (!loading && !tour && !error)) {
    return (
      <section className="page-container page-top min-h-[70vh]">
        <div className="pt-10">
          <p className="t-h3">{t("tour.detail.notFound")}</p>
          <button type="button" onClick={() => navigateTo("/explore")} className="btn-primary mt-6">
            <ArrowLeft size={18} aria-hidden="true" />
            {t("tour.detail.backToCatalogue")}
          </button>
        </div>
      </section>
    )
  }

  return (
    <div>
      {loading ? (
        <div className="page-container page-top min-h-[70vh]" role="status" aria-label={t("tour.detail.loadingAria")}>
          <div className="h-12 w-2/3 animate-pulse rounded-field bg-mist" />
          <div className="mt-6 aspect-[16/8] animate-pulse rounded-panel bg-mist" />
        </div>
      ) : error || !tour ? (
        <div className="page-container page-top min-h-[70vh]">
          <div role="alert" className="pt-10">
            <p className="t-h3">{t("tour.detail.loadingError")}</p>
            <button type="button" onClick={() => navigateTo("/explore")} className="btn-primary mt-6">
              {t("tour.detail.backToCatalogue")}
            </button>
          </div>
        </div>
      ) : (
        <TourDetailsContent key={tour.slug} tour={tour} />
      )}
      {tour && !loading && !error && <ContactDock variant="tour" tourSlug={tour.slug} />}
    </div>
  )
}
