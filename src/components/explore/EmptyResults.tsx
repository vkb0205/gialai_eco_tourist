import { ArrowCounterClockwise, Binoculars } from "@phosphor-icons/react"
import type { RelaxSuggestion } from "@/lib/filterTours"
import { useT } from "@/i18n"

/**
 * Zero-result state (FR-011, SC-007).
 *
 * Never a bare "no results". The engine identifies which single filter is
 * costing the most matches, so the traveller is offered one concrete step back
 * plus the blanket reset, and always learns how many packages each would
 * return.
 */
export default function EmptyResults({
  suggestion,
  onRelax,
  onClearAll,
}: {
  /** Best single filter to drop, or null when nothing would help. */
  suggestion: RelaxSuggestion | null
  onRelax: (suggestion: RelaxSuggestion) => void
  onClearAll: () => void
}) {
  const t = useT()
  return (
    <div className="flex flex-col items-start rounded-panel bg-mist px-6 py-12 lg:px-12">
      <Binoculars size={28} aria-hidden="true" className="text-forest" />

      <h2 className="t-h2 mt-5">
        {t("explore.results.noResultsTitle")}
      </h2>

      <p className="t-body mt-3 max-w-[34rem]">
        {suggestion
          ? t("explore.results.noResultsNarrow")
          : t("explore.results.noResultsEmpty")}
      </p>

      <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        {suggestion && (
          <button
            type="button"
            onClick={() => onRelax(suggestion)}
            className="btn-primary"
          >
            {t("explore.results.removeSuggestion", { suggestion: suggestion.label })}
            <span className="font-normal tabular-nums">
              {t("explore.results.suggestionCount", { count: suggestion.resultingCount })}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onClearAll}
          className="btn-outline"
        >
          <ArrowCounterClockwise size={16} aria-hidden="true" />
          {t("common.clearAllFilters")}
        </button>
      </div>
    </div>
  )
}
