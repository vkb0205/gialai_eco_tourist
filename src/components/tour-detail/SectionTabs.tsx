import { useEffect, useState } from "react"
import { useT } from "@/i18n"

export type SectionTab = { id: string; label: string }

/** Sticky in-page tabs; the tab of the section in view is highlighted. */
export default function SectionTabs({
  tabs,
  mobileTabs,
}: {
  tabs: SectionTab[]
  mobileTabs: SectionTab[]
}) {
  const t = useT()
  const [current, setCurrent] = useState(tabs[0]?.id ?? "")

  useEffect(() => {
    const onScroll = () => {
      const desktop = window.innerWidth >= 1280
      const activeTabs = desktop ? tabs : mobileTabs
      const threshold = desktop ? 176 : 152
      let found = activeTabs[0]?.id ?? ""
      for (const tab of activeTabs) {
        const element = document.getElementById(tab.id)
        if (element && element.getBoundingClientRect().top <= threshold) found = tab.id
      }
      setCurrent(found)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [tabs, mobileTabs])

  const renderTabs = (items: SectionTab[]) => (
    <ul className={"scrollbar-hide relative m-0 flex list-none gap-6 overflow-x-auto p-0 lg:gap-8"}>
      {items.map((tab) => (
        <li key={tab.id} className="shrink-0">
          <a
            href={`#${tab.id}`}
            onClick={(event) => {
              event.preventDefault()
              document.getElementById(tab.id)?.scrollIntoView({ behavior: "smooth", block: "start" })
              setCurrent(tab.id)
            }}
            aria-current={current === tab.id ? "true" : undefined}
            className={`-mb-px flex min-h-13 items-center border-b-2 text-[15px] leading-[22px] ${
              current === tab.id ? "border-forest font-semibold text-ink" : "border-transparent text-body hover:text-ink"
            }`}
          >
            {tab.label}
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <nav
      aria-label={t("tour.detail.sectionTabsAria")}
      className="sticky top-[72px] z-30 border-b border-line bg-paper max-md:-mx-5 max-md:px-5 xl:top-[88px]"
    >
      <div className="xl:hidden">{renderTabs(mobileTabs)}</div>
      <div className="hidden xl:block">{renderTabs(tabs)}</div>
    </nav>
  )
}
