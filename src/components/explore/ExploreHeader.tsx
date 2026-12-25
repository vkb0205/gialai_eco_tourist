import { useEffect, useRef, useState } from "react"
import { MagnifyingGlass, X } from "@phosphor-icons/react"
import { navigateTo } from "@/lib/useHashRoute"
import { useT } from "@/i18n"

/**
 * Explore page header: breadcrumb, title, intro and the keyword search.
 * The input keeps a local draft and reports it on a short debounce, so typing
 * does not write a history entry per keystroke while the URL still remains the
 * source of truth (FR-007).
 */

const COMMIT_DELAY_MS = 220

export default function ExploreHeader({
  keyword,
  onKeywordChange,
  catalogueSize,
  selectionTitle,
}: {
  /** Committed keyword, as held in the URL. */
  keyword: string
  onKeywordChange: (value: string) => void
  catalogueSize: number
  selectionTitle?: string
}) {
  const t = useT()
  const [draft, setDraft] = useState(keyword)
  // Last value this component pushed upward, used to tell our own echo apart
  // from an external change such as removing the keyword chip or going back.
  const emitted = useRef(keyword)

  useEffect(() => {
    if (keyword !== emitted.current) {
      emitted.current = keyword
      setDraft(keyword)
    }
  }, [keyword])

  useEffect(() => {
    if (draft === emitted.current) return
    const timer = window.setTimeout(() => {
      emitted.current = draft
      onKeywordChange(draft)
    }, COMMIT_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [draft, onKeywordChange])

  const commitNow = () => {
    emitted.current = draft
    onKeywordChange(draft)
  }

  const clear = () => {
    setDraft("")
    emitted.current = ""
    onKeywordChange("")
  }

  const title = selectionTitle ?? t("explore.header.title")

  return (
    <header className="page-container page-top pb-8 lg:pb-10">
      <nav aria-label={t("explore.header.breadcrumbAria")} className="crumbs">
        <a
          href="#/"
          onClick={(event) => {
            event.preventDefault()
            navigateTo("/")
          }}
        >
          {t("common.home")}
        </a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <h1 className="t-h1 mt-1">{title}</h1>
      <p className="t-body mt-4">
        {catalogueSize > 0
          ? t("explore.header.description", { count: catalogueSize })
          : t("explore.header.descriptionNoCount")}
      </p>

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          commitNow()
        }}
        className="mt-6 max-w-[640px] lg:mt-8"
      >
        <label htmlFor="explore-search" className="sr-only">
          {t("explore.header.searchLabel")}
        </label>
        <div className="relative">
          <MagnifyingGlass
            size={20}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle"
            aria-hidden="true"
          />
          <input
            id="explore-search"
            type="search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t("explore.header.searchPlaceholder")}
            autoComplete="off"
            maxLength={120}
            className="field pl-12 pr-12 [&::-webkit-search-cancel-button]:hidden"
          />
          {draft && (
            <button
              type="button"
              onClick={clear}
              aria-label={t("explore.header.clearSearch")}
              className="absolute right-1 top-1 flex size-11 items-center justify-center rounded-button text-ink hover:bg-leaf"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </form>
    </header>
  )
}
