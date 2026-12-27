import type { FacetKey } from "@/data/filters"
import type { FilterState, SortMode } from "@/lib/filterTours"
import ExploreFilters from "./ExploreFilters"
import { useT } from "@/i18n"

/**
 * Sticky desktop filter panel, shown at `lg` and above. Below that breakpoint
 * the same facets are presented by
 * [`FilterDrawer`](./FilterDrawer.tsx) instead (FR-012).
 */
export default function FilterRail({
  state,
  facetCounts,
  regionCounts,
  onToggle,
  onToggleRegion,
  onSelectAllRegions,
  onSortChange,
  onClearAll,
}: {
  state: FilterState
  facetCounts: Record<FacetKey, Record<string, number>>
  regionCounts: Record<string, number>
  onToggle: (groupKey: FacetKey, value: string) => void
  onToggleRegion: (slug: string) => void
  onSelectAllRegions: () => void
  onSortChange: (sort: SortMode) => void
  onClearAll: () => void
}) {
  const t = useT()
  return (
    <aside
      aria-label={t("explore.filters.drawerTitle")}
      className="hidden self-start lg:sticky lg:top-[96px] lg:block lg:max-h-[calc(100dvh-120px)] lg:overflow-y-auto lg:pl-1 lg:pr-3 xl:top-[calc(var(--bar-min)+32px)] xl:max-h-[calc(100dvh-var(--bar-min)-56px)]"
    >
      <ExploreFilters
        state={state}
        facetCounts={facetCounts}
        regionCounts={regionCounts}
        idPrefix="rail"
        onToggleFacet={onToggle}
        onToggleRegion={onToggleRegion}
        onSelectAllRegions={onSelectAllRegions}
        onSortChange={onSortChange}
        onClearAll={onClearAll}
        showRegions={false}
      />
    </aside>
  )
}
