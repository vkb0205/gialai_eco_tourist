import { CaretDown } from "@phosphor-icons/react"
import { facetGroups } from "@/data/filters"
import type { FacetKey } from "@/data/filters"
import { regions } from "@/data/regions"
import { SORT_LABELS, SORT_MODES } from "@/lib/filterTours"
import type { FilterState, SortMode } from "@/lib/filterTours"
import { useT } from "@/i18n"

const EXTRA_FACET_KEYS: FacetKey[] = [
  "price",
  "difficulty",
  "season",
  "group",
  "tourGroup",
  "destination",
  "special",
]

const groupTitle = "mb-1 block text-[15px] font-semibold leading-[22px] text-ink"

function FacetOptions({
  groupKey,
  state,
  counts,
  idPrefix,
  onToggle,
}: {
  groupKey: FacetKey
  state: FilterState
  counts: Record<FacetKey, Record<string, number>>
  idPrefix: string
  onToggle: (groupKey: FacetKey, value: string) => void
}) {
  const group = facetGroups.find((candidate) => candidate.key === groupKey)
  if (!group) return null

  const selected = state.facets[groupKey] ?? []
  const isSingle = group.mode === "single"

  return (
    <div className="flex flex-col">
      {group.options.map((option) => {
        const count = counts[groupKey]?.[option.value] ?? 0
        const checked = selected.includes(option.value)
        const disabled = count === 0 && !checked
        const inputId = `${idPrefix}-${groupKey}-${option.value}`

        return (
          <label
            key={option.value}
            htmlFor={inputId}
            title={option.label}
            className={`flex min-h-11 w-full items-center gap-3 text-[15px] leading-[22px] lg:min-h-9 ${
              checked ? "font-medium text-forest" : "text-body"
            } ${disabled ? "cursor-not-allowed text-subtle" : "cursor-pointer hover:text-ink"}`}
          >
            <input
              id={inputId}
              type={isSingle ? "radio" : "checkbox"}
              name={`${idPrefix}-${groupKey}`}
              value={option.value}
              checked={checked}
              disabled={disabled}
              onChange={() => onToggle(groupKey, option.value)}
              className="size-[18px] shrink-0 accent-forest disabled:cursor-not-allowed"
            />
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            <span className="shrink-0 text-[13px] tabular-nums text-subtle">
              {count}
            </span>
          </label>
        )
      })}
    </div>
  )
}

export default function ExploreFilters({
  state,
  facetCounts,
  regionCounts,
  idPrefix,
  onToggleRegion,
  onSelectAllRegions,
  onToggleFacet,
  onSortChange,
  onClearAll,
  showRegions = true,
}: {
  state: FilterState
  facetCounts: Record<FacetKey, Record<string, number>>
  regionCounts: Record<string, number>
  idPrefix: string
  onToggleRegion: (slug: string) => void
  onSelectAllRegions: () => void
  onToggleFacet: (groupKey: FacetKey, value: string) => void
  onSortChange: (sort: SortMode) => void
  onClearAll: () => void
  showRegions?: boolean
}) {
  const t = useT()
  const allRegionsSelected = state.regions.length === 0
  const sections = [
    { key: "theme" as const, label: "explore.filters.theme" as const },
    { key: "duration" as const, label: "explore.filters.duration" as const },
  ]

  return (
    <div className="flex flex-col divide-y divide-line [&>section]:py-5 [&>section:first-child]:pt-0">
      {showRegions && (
        <section aria-labelledby={`${idPrefix}-regions-label`}>
          <h3
            id={`${idPrefix}-regions-label`}
            className={groupTitle}
          >
            {t("explore.filters.region")}
          </h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("explore.filters.regionShortAria")}>
            <button
              type="button"
              onClick={onSelectAllRegions}
              aria-pressed={allRegionsSelected}
              className="chip"
            >
              {t("explore.filters.all")}
            </button>
            {regions.map((region) => {
              const selected = state.regions.includes(region.slug)
              const count = regionCounts[region.slug] ?? 0
              return (
                <button
                  key={region.slug}
                  type="button"
                  onClick={() => onToggleRegion(region.slug)}
                  aria-pressed={selected}
                  className="chip"
                >
                  {region.name}
                  <span className="text-sm font-normal tabular-nums">
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {sections.map(({ key, label }) => (
        <section key={key} aria-labelledby={`${idPrefix}-${key}-label`}>
          <h3
            id={`${idPrefix}-${key}-label`}
            className={groupTitle}
          >
            {t(label)}
          </h3>
          <FacetOptions
            groupKey={key}
            state={state}
            counts={facetCounts}
            idPrefix={idPrefix}
            onToggle={onToggleFacet}
          />
        </section>
      ))}

      <section aria-labelledby={`${idPrefix}-sort-label`}>
        <label
          id={`${idPrefix}-sort-label`}
          htmlFor={`${idPrefix}-sort`}
          className={groupTitle}
        >
          {t("explore.filters.sort")}
        </label>
        <div className="relative">
          <select
            id={`${idPrefix}-sort`}
            value={state.sort}
            onChange={(event) => onSortChange(event.target.value as SortMode)}
            className="field min-h-11 cursor-pointer appearance-none py-2 pl-3 pr-9 text-[15px] max-lg:text-base"
          >
            {SORT_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {SORT_LABELS[mode]}
              </option>
            ))}
          </select>
          <CaretDown
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink"
          />
        </div>
      </section>

      <section aria-labelledby={`${idPrefix}-extra-label`}>
        <h3
          id={`${idPrefix}-extra-label`}
          className={groupTitle}
        >
          {t("explore.filters.other")}
        </h3>
        <div className="flex flex-col">
          {EXTRA_FACET_KEYS.map((key) => {
            const group = facetGroups.find((candidate) => candidate.key === key)
            if (!group) return null
            const selected = state.facets[key] ?? []

            return (
              <details
                key={key}
                className="group/extra"
                open={selected.length > 0}
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-[15px] text-ink hover:text-forest">
                  <span className="truncate">{group.label}</span>
                  {selected.length > 0 && (
                    <span className="ml-auto text-[13px] font-semibold tabular-nums text-forest">
                      {selected.length}
                    </span>
                  )}
                  <CaretDown
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 transition-transform group-open/extra:rotate-180"
                  />
                </summary>
                <div className="pb-3">
                  <FacetOptions
                    groupKey={key}
                    state={state}
                    counts={facetCounts}
                    idPrefix={idPrefix}
                    onToggle={onToggleFacet}
                  />
                </div>
              </details>
            )
          })}
        </div>
      </section>

      <div className="pt-2">
        <button
          type="button"
          onClick={onClearAll}
          className="text-link"
        >
          {t("explore.filters.clear")}
        </button>
      </div>
    </div>
  )
}
