import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight,
  CaretDown,
  CaretLeft,
  CaretRight,
  FunnelSimple,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react"
import { regions, regionName } from "@/data/regions"
import { vehicles } from "@/data/carRental"
import type { Vehicle } from "@/data/carRental"
import { carFacetGroups, carFacetOptionLabel, categoryLabel, fuelLabel, transmissionLabel } from "@/data/carRentalFilters"
import type { CarFacetKey } from "@/data/carRentalFilters"
import { filterVehicles, CAR_SORT_LABELS, CAR_SORT_MODES, countActiveCarFilters, suggestCarRelaxation } from "@/lib/filterVehicles"
import type { CarFilterState, CarRelaxSuggestion, CarSortMode } from "@/lib/filterVehicles"
import { clearAllCarFilters, parseCarFilterState, serialiseCarFilterState, toggleCarFacet, toggleCarRegion } from "@/lib/vehicleUrlState"
import { navigateTo } from "@/lib/useHashRoute"
import { FORM_ID } from "@/components/services/ServiceForm"
import { formatVnd } from "@/lib/text"
import { useLang, useT } from "@/i18n"

function goToEnquiry(event: { preventDefault(): void }) {
  event.preventDefault()
  navigateTo("/services", "service=car", { scrollTo: FORM_ID })
}

function RentalHeader({ keyword, onKeywordChange }: { keyword: string; onKeywordChange: (value: string) => void }) {
  const t = useT()
  const [draft, setDraft] = useState(keyword)
  useEffect(() => setDraft(keyword), [keyword])
  useEffect(() => {
    const timer = window.setTimeout(() => onKeywordChange(draft), 240)
    return () => window.clearTimeout(timer)
  }, [draft, onKeywordChange])

  return (
    <header className="page-container page-top pb-8 lg:pb-10">
      <nav aria-label={t("services.breadcrumbAria")} className="crumbs">
        <a href="#/">{t("services.home")}</a>
        <span aria-hidden="true">/</span>
        <a href="#/services">{t("services.breadcrumb")}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{t("nav.serviceCar")}</span>
      </nav>
      <h1 className="t-h1 mt-1">{t("vehicle.pageTitle")}</h1>
      <p className="t-body mt-4">{t("vehicle.pageDescription")}</p>
      <dl className="m-0 mt-6 flex flex-wrap gap-x-10 gap-y-3">
        {[["4–45", "vehicle.seatCountLabel"], ["8", "vehicle.regionCountLabel"], ["24/7", "vehicle.supportLabel"]].map(([value, key]) => (
          <div key={key} className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
            <dd className="t-h3 order-first">{value}</dd>
            <dt className="t-small">{t(key as "vehicle.seatCountLabel" | "vehicle.regionCountLabel" | "vehicle.supportLabel")}</dt>
          </div>
        ))}
      </dl>
      <form role="search" className="mt-6 max-w-[640px] lg:mt-8" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="rental-search" className="sr-only">{t("vehicle.searchLabel")}</label>
        <div className="relative">
          <MagnifyingGlass size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle" aria-hidden="true" />
          <input id="rental-search" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t("vehicle.searchPlaceholder")} autoComplete="off" className="field pl-12 pr-12" />
          {draft && (
            <button type="button" onClick={() => setDraft("")} aria-label={t("vehicle.clearSearch")} className="absolute right-1 top-1 flex size-11 items-center justify-center rounded-button text-ink hover:bg-leaf">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </form>
    </header>
  )
}

function Facets({ state, counts, onToggle, idPrefix }: { state: CarFilterState; counts: Record<CarFacetKey, Record<string, number>>; onToggle: (key: CarFacetKey, value: string) => void; idPrefix: string }) {
  return (
    <div className="flex flex-col divide-y divide-line border-y border-line">
      {carFacetGroups.map((group) => (
        <details key={group.key} open={group.key === "category" || group.key === "seats" || group.key === "driver"} className="group">
          <summary className="flex min-h-13 cursor-pointer list-none select-none items-center justify-between gap-3 text-[15px] font-semibold text-ink hover:text-forest">
            {group.label}
            <CaretDown size={14} aria-hidden="true" className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="pb-4">
            {group.options.map((option) => {
              const count = counts[group.key]?.[option.value] ?? 0
              const checked = state.facets[group.key]?.includes(option.value)
              const disabled = !checked && count === 0
              const id = `${idPrefix}-${group.key}-${option.value}`
              return (
                <label key={option.value} htmlFor={id} className={`flex min-h-11 items-center gap-3 text-[15px] leading-[22px] lg:min-h-9 ${checked ? "font-medium text-forest" : "text-body"} ${disabled ? "cursor-not-allowed text-subtle" : "cursor-pointer hover:text-ink"}`}>
                  <input id={id} type={group.mode === "single" ? "radio" : "checkbox"} checked={checked} disabled={disabled} onChange={() => onToggle(group.key, option.value)} className="size-[18px] shrink-0 accent-forest" />
                  <span className="flex-1">{option.label}</span>
                  <span className="text-[13px] tabular-nums text-subtle">{count}</span>
                </label>
              )
            })}
          </div>
        </details>
      ))}
    </div>
  )
}

function RegionFilter({ selected, counts, onToggle }: { selected: string[]; counts: Record<string, number>; onToggle: (slug: string) => void }) {
  const t = useT()
  return (
    <section>
      <h2 className="text-[14px] font-medium leading-[22px] text-ink">{t("vehicle.chooseRoute")}</h2>
      <div className="scrollbar-hide relative -mx-5 mt-1 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:px-0" role="group" aria-label={t("vehicle.regionFilter")}>
        {regions.map((region) => {
          const active = selected.includes(region.slug)
          const count = counts[region.slug] ?? 0
          return (
            <button key={region.slug} type="button" disabled={!active && count === 0} aria-pressed={active} onClick={() => onToggle(region.slug)} className="chip">
              {region.name}
              <span className="text-sm font-normal tabular-nums">{count}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const t = useT()
  const [failed, setFailed] = useState(false)
  const facts = [t("vehicle.seats", { count: vehicle.seats }), transmissionLabel(vehicle.transmission), fuelLabel(vehicle.fuel)]
  return (
    <article className="group relative flex h-full flex-col">
      <div className="photo aspect-[4/3]">
        {failed ? (
          <div className="t-small flex h-full items-center justify-center">{t("vehicle.imagePlaceholder")}</div>
        ) : (
          <img src={vehicle.image} alt={vehicle.name} onError={() => setFailed(true)} loading="lazy" />
        )}
      </div>
      <p className="t-small mt-4">{vehicle.brand} · {categoryLabel(vehicle.category)}</p>
      <h3 className="t-h3 mt-1">{vehicle.name}</h3>
      <p className="mt-1.5 line-clamp-2 text-[15px] leading-6 text-body">{vehicle.blurb}</p>
      <p className="t-small mt-1.5">{facts.join(" · ")}</p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
        <p className="m-0">
          <span className="t-small block">{t("vehicle.pricePerDay")}</span>
          <strong className="block text-base font-semibold leading-6 text-ink">{formatVnd(vehicle.pricePerDayVnd)}</strong>
        </p>
        <a href="#/services?service=car" onClick={goToEnquiry} className="text-link -mb-2.5 shrink-0">
          {t("vehicle.book")} <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}

function EmptyRental({ suggestion, onRelax, onClear }: { suggestion: CarRelaxSuggestion | null; onRelax: (suggestion: CarRelaxSuggestion) => void; onClear: () => void }) {
  const t = useT()
  return (
    <div className="rounded-panel bg-mist px-6 py-12 lg:px-12">
      <h2 className="t-h2">{t("vehicle.noMatchTitle")}</h2>
      <p className="t-body mt-3">{t("vehicle.noMatchDescription")}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        {suggestion && <button type="button" onClick={() => onRelax(suggestion)} className="btn-primary">{t("vehicle.relaxFilter", { filter: suggestion.label })}</button>}
        <button type="button" onClick={onClear} className="btn-outline">{t("common.clearAll")}</button>
      </div>
    </div>
  )
}

export default function CarRentalPage({ query }: { query: string }) {
  const t = useT()
  const lang = useLang()
  const state = useMemo(() => parseCarFilterState(query), [query])
  const result = useMemo(() => filterVehicles(vehicles, state), [state, lang])
  const activeCount = countActiveCarFilters(state)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [ready, setReady] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const pageSize = 6
  useEffect(() => { const frame = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(frame) }, [])
  useEffect(() => setPage(1), [query])
  const apply = useCallback((next: CarFilterState) => navigateTo("/car-rental", serialiseCarFilterState(next)), [])
  const onToggleRegion = useCallback((slug: string) => apply(toggleCarRegion(state, slug)), [apply, state])
  const onToggleFacet = useCallback((key: CarFacetKey, value: string) => apply(toggleCarFacet(state, key, value)), [apply, state])
  const onClear = useCallback(() => apply(clearAllCarFilters(state)), [apply, state])
  const onKeyword = useCallback((keyword: string) => apply({ ...state, keyword }), [apply, state])
  const onRemove = useCallback((kind: "region" | "facet" | "keyword", value: string, groupKey?: CarFacetKey) => { if (kind === "region") onToggleRegion(value); else if (kind === "facet" && groupKey) onToggleFacet(groupKey, value); else onKeyword("") }, [onKeyword, onToggleFacet, onToggleRegion])
  const suggestion = useMemo(() => result.total === 0 ? suggestCarRelaxation(vehicles, state, (kind, groupKey, value) => kind === "region" ? regionName(value) : kind === "facet" && groupKey ? carFacetOptionLabel(groupKey, value) : t("common.keywordQuoted", { keyword: value })) : null, [result.total, state, lang, t])
  const pageCount = Math.max(1, Math.ceil(result.total / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visible = result.vehicles.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const chips = [...state.regions.map((value) => ({ kind: "region" as const, value, label: regionName(value) })), ...Object.entries(state.facets).flatMap(([groupKey, values]) => values.map((value) => ({ kind: "facet" as const, groupKey: groupKey as CarFacetKey, value, label: carFacetOptionLabel(groupKey, value) }))), ...(state.keyword.trim() ? [{ kind: "keyword" as const, value: state.keyword, label: t("common.keywordLabel", { keyword: state.keyword }) }] : [])]

  return (
    <div className="pb-24">
      <RentalHeader keyword={state.keyword} onKeywordChange={onKeyword} />
      <div className="page-container">
        <RegionFilter selected={state.regions} counts={result.regionCounts} onToggle={onToggleRegion} />

        <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-12">
          <aside aria-label={t("vehicle.filterAria")} className="hidden lg:sticky lg:top-[96px] lg:block lg:max-h-[calc(100dvh-120px)] lg:self-start lg:overflow-y-auto lg:pl-1 lg:pr-3 xl:top-[calc(var(--bar-min)+32px)] xl:max-h-[calc(100dvh-var(--bar-min)-56px)]">
            <div>
              <div className="flex min-h-11 items-center justify-between gap-3">
                <h2 className="t-h3">{t("vehicle.filter")}</h2>
                {activeCount > 0 && <button type="button" onClick={onClear} className="text-link">{t("common.clearAll")}</button>}
              </div>
              <div className="mt-3">
                <Facets state={state} counts={result.facetCounts} onToggle={onToggleFacet} idPrefix="rental-rail" />
              </div>
            </div>
          </aside>

          <section aria-labelledby="rental-results" className="min-w-0">
            <h2 id="rental-results" className="sr-only">{t("vehicle.resultsHeading")}</h2>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="m-0 text-[15px] leading-[22px] text-body" aria-live="polite">{t("vehicle.resultsCount", { count: result.total })}</p>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <button ref={triggerRef} type="button" onClick={() => setDrawerOpen(true)} aria-haspopup="dialog" aria-expanded={drawerOpen} className="chip lg:hidden">
                  <FunnelSimple className="h-4 w-4" aria-hidden="true" /> {t("vehicle.filter")}
                  {activeCount > 0 && <span className="flex size-6 items-center justify-center rounded bg-forest text-[13px] font-semibold tabular-nums text-paper">{activeCount}</span>}
                </button>
                <label htmlFor="car-sort" className="sr-only text-[15px] text-body sm:not-sr-only">{t("vehicle.sort")}</label>
                <div className="relative min-w-0 flex-1 sm:flex-none">
                  <select id="car-sort" value={state.sort} onChange={(event) => apply({ ...state, sort: event.target.value as CarSortMode })} className="field min-h-11 cursor-pointer appearance-none py-2 pr-10">
                    {CAR_SORT_MODES.map((mode) => <option key={mode} value={mode}>{CAR_SORT_LABELS[mode]}</option>)}
                  </select>
                  <CaretDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {chips.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                  <button key={`${chip.kind}-${"groupKey" in chip ? chip.groupKey : ""}-${chip.value}`} type="button" onClick={() => onRemove(chip.kind, chip.value, "groupKey" in chip ? chip.groupKey : undefined)} className="chip chip-on">
                    {chip.label}<X className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only">{t("vehicle.removeFilter")}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="pt-6">
              {!ready ? (
                <div aria-hidden="true" className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[4/5] rounded-photo bg-mist motion-safe:animate-pulse" />)}
                </div>
              ) : result.total === 0 ? (
                <EmptyRental suggestion={suggestion} onRelax={(item) => { if (item.kind === "region") onToggleRegion(item.value ?? ""); else if (item.kind === "facet" && item.groupKey) onToggleFacet(item.groupKey, item.value ?? ""); else onKeyword("") }} onClear={onClear} />
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                    {visible.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
                  </div>
                  {pageCount > 1 && (
                    <nav aria-label={t("common.pagination")} className="mt-14 flex items-center justify-center gap-2">
                      <button type="button" disabled={currentPage === 1} onClick={() => setPage((p) => p - 1)} aria-label={t("common.previousPage")} className="chip w-11 justify-center !px-0"><CaretLeft className="h-4 w-4" aria-hidden="true" /></button>
                      {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                        <button key={p} type="button" onClick={() => setPage(p)} aria-label={t("common.pageNumber", { page: p })} aria-current={p === currentPage ? "page" : undefined} className={`chip min-w-11 justify-center !px-3 tabular-nums ${p === currentPage ? "chip-on" : ""}`}>{p}</button>
                      ))}
                      <button type="button" disabled={currentPage === pageCount} onClick={() => setPage((p) => p + 1)} aria-label={t("common.nextPage")} className="chip w-11 justify-center !px-0"><CaretRight className="h-4 w-4" aria-hidden="true" /></button>
                    </nav>
                  )}
                </>
              )}
            </div>
          </section>
        </div>

        <section className="mt-20 flex flex-col gap-6 rounded-panel bg-mist p-6 md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <h2 className="t-h3">{t("vehicle.bulkTitle")}</h2>
            <p className="t-body mt-2">{t("vehicle.bulkDescription")}</p>
          </div>
          <a href="#/services?service=car" onClick={goToEnquiry} className="btn-outline shrink-0">
            {t("vehicle.bulkQuote")}
          </a>
        </section>
      </div>

      <RentalDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} state={state} counts={result.facetCounts} onToggle={onToggleFacet} onClear={onClear} resultCount={result.total} />
    </div>
  )
}

function RentalDrawer({ open, onClose, state, counts, onToggle, onClear, resultCount }: { open: boolean; onClose: () => void; state: CarFilterState; counts: Record<CarFacetKey, Record<string, number>>; onToggle: (key: CarFacetKey, value: string) => void; onClear: () => void; resultCount: number }) {
  const t = useT()
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] lg:hidden">
      <button type="button" onClick={onClose} aria-label={t("vehicle.closeFilter")} className="absolute inset-0 bg-ink/50" />
      <div role="dialog" aria-modal="true" aria-label={t("vehicle.filterAria")} className="absolute inset-y-0 right-0 flex w-full max-w-[26rem] flex-col overflow-y-auto bg-paper">
        <div className="flex items-center justify-between border-b border-line py-3 pl-5 pr-3">
          <h2 className="t-h3">{t("vehicle.filter")}</h2>
          <button type="button" onClick={onClose} aria-label={t("vehicle.closeFilter")} className="flex size-11 items-center justify-center rounded-button text-ink hover:bg-leaf"><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>
        <div className="flex-1 px-5 py-5">
          <Facets state={state} counts={counts} onToggle={onToggle} idPrefix="rental-drawer" />
        </div>
        <div className="sticky bottom-0 flex gap-3 border-t border-line bg-paper px-5 py-4">
          <button type="button" onClick={onClear} className="btn-outline">{t("common.clearAll")}</button>
          <button type="button" onClick={onClose} className="btn-primary flex-1">{t("vehicle.showCount", { count: resultCount })}</button>
        </div>
      </div>
    </div>
  )
}
