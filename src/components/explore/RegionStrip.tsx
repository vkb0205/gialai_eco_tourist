import { regions } from "@/data/regions"
import { useT } from "@/i18n"

/**
 * Region chips stay in one row so the region filter spans the full catalogue.
 *
 * Regions stay in fixed north-to-south order and a region with no matches is
 * shown disabled with its zero count rather than removed (FR-010), so the
 * geography of the catalogue never appears to change under the traveller.
 */
export default function RegionStrip({
  selected,
  counts,
  onToggle,
  onSelectAll,
}: {
  selected: string[]
  counts: Record<string, number>
  onToggle: (slug: string) => void
  onSelectAll: () => void
}) {
  const t = useT()
  const allRegionsSelected = selected.length === 0
  const totalCount = Object.values(counts).reduce((sum, count) => sum + count, 0)

  return (
    <section aria-labelledby="region-strip-heading">
      <h2 id="region-strip-heading" className="sr-only">
        {t("explore.regionStrip.title")}
      </h2>
      <div
        className="scrollbar-hide relative -mx-5 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:px-0"
        role="group"
        aria-label={t("explore.regionStrip.aria")}
      >
        <button type="button" onClick={onSelectAll} aria-pressed={allRegionsSelected} className="chip">
          {t("explore.filters.all")}
          <span className="text-sm font-normal tabular-nums" aria-hidden="true">
            {totalCount}
          </span>
          <span className="sr-only">
            {totalCount === 1 ? t("explore.regionStrip.countOne") : t("explore.regionStrip.countMany", { count: totalCount })}
          </span>
        </button>
        {regions.map((region) => {
          const count = counts[region.slug] ?? 0
          const active = selected.includes(region.slug)
          // A selected region always stays operable, so it can be deselected
          // even when its own count reads zero under other constraints.
          const disabled = count === 0 && !active

          return (
            <button
              key={region.slug}
              type="button"
              onClick={() => onToggle(region.slug)}
              disabled={disabled}
              aria-pressed={active}
              title={region.characterisation}
              className="chip"
            >
              {region.name}
              <span className="text-sm font-normal tabular-nums" aria-hidden="true">
                {count}
              </span>
              <span className="sr-only">
                {count === 1 ? t("explore.regionStrip.countOne") : t("explore.regionStrip.countMany", { count })}
                {disabled ? t("explore.filters.notAvailable") : ""}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
