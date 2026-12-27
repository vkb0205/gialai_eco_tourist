import BrandLine, { BrandDetails } from "@/components/ui/BrandLine"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { CaretDown, List, Phone, X } from "@phosphor-icons/react"
import logo from "@/imports/logo.png"
import { navigateTo, useHashRoute } from "@/lib/useHashRoute"
import type { RoutePath } from "@/lib/useHashRoute"
import { FORM_ID } from "@/components/services/ServiceForm"
import ContactList from "@/components/ui/ContactList"
import { primaryContact } from "@/data/contacts"
import { setLang, useLang, useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

/** Top-level item in the computer menu. Home is the logo there.
    The sizes are the most that keep all seven on one line in Vietnamese at each width. */
const navItem =
  "flex min-h-10 items-center whitespace-nowrap font-medium leading-[1.4] text-ink hover:text-forest aria-[current=page]:text-forest"
/** Row in the phone menu. */
const menuRow = "flex min-h-14 items-center border-b border-line text-[22px] font-medium text-ink hover:text-forest"

export type NavLink = { label: MessageKey | ""; path: RoutePath; query?: string; section?: string }

export const navLinks: NavLink[] = [
  { label: "nav.home", path: "/" },
  { label: "nav.domestic", path: "/explore", query: "tourGroup=domestic" },
  { label: "nav.international", path: "/explore", query: "tourGroup=international" },
  { label: "nav.cruises", path: "/explore", query: "tourGroup=special&special=cruise" },
  { label: "nav.studentsShort", path: "/explore", query: "tourGroup=special&special=students" },
  { label: "nav.veterans", path: "/explore", query: "tourGroup=special&special=veterans" },
  { label: "nav.otherServices", path: "/services" },
  { label: "nav.about", path: "/", section: "about" },
]

export function hrefFor(link: NavLink) {
  return link.section ? `#${link.section}` : `#${link.path}${link.query ? `?${link.query}` : ""}`
}

export function followNavLink(event: { preventDefault(): void }, link: NavLink) {
  event.preventDefault()
  navigateTo(link.path, link.query ?? "", link.section ? { scrollTo: link.section } : undefined)
}

export function goToEnquiry(event: { preventDefault(): void }) {
  event.preventDefault()
  navigateTo("/services", "service=general", { scrollTo: FORM_ID })
}

type MenuChild = { label: MessageKey; path: RoutePath; query?: string }
type DropdownId = "domestic" | "international" | "services"

const dropdowns: Record<DropdownId, { label: MessageKey; link: NavLink; children: MenuChild[] }> = {
  domestic: {
    label: "nav.domestic",
    link: navLinks[1],
    children: [
      { label: "home.region.tayNguyen", path: "/explore", query: "tourGroup=domestic&vung=tay-nguyen" },
      { label: "home.region.north", path: "/explore", query: "tourGroup=domestic&vung=mien-bac" },
      { label: "home.region.central", path: "/explore", query: "tourGroup=domestic&vung=mien-trung" },
      { label: "home.region.south", path: "/explore", query: "tourGroup=domestic&vung=mien-nam" },
    ],
  },
  international: {
    label: "nav.international",
    link: navLinks[2],
    children: [
      ["thai-lan", "filter.destination.thailand"],
      ["campuchia", "filter.destination.cambodia"],
      ["lao", "filter.destination.laos"],
      ["singapore", "filter.destination.singapore"],
      ["malaysia", "filter.destination.malaysia"],
      ["han-quoc", "filter.destination.korea"],
      ["nhat-ban", "filter.destination.japan"],
      ["trung-quoc", "filter.destination.china"],
      ["sri-lanka", "filter.destination.sriLanka"],
      ["indonesia", "filter.destination.indonesia"],
      ["bali", "filter.destination.bali"],
      ["myanmar", "filter.destination.myanmar"],
      ["mong-co", "filter.destination.mongolia"],
      ["my", "filter.destination.us"],
      ["phap", "filter.destination.france"],
      ["duc", "filter.destination.germany"],
      ["bi", "filter.destination.belgium"],
      ["ha-lan", "filter.destination.netherlands"],
    ].map(([slug, label]) => ({
      label: label as MessageKey,
      path: "/explore" as const,
      query: `tourGroup=international&destination=${slug}`,
    })),
  },
  services: {
    label: "nav.otherServices",
    link: navLinks[6],
    children: [
      { label: "nav.serviceFlight", path: "/services", query: "service=flight" },
      { label: "nav.serviceCar", path: "/car-rental" },
      { label: "nav.serviceVisa", path: "/services", query: "service=visa" },
      { label: "nav.servicePassport", path: "/services", query: "service=visa" },
    ],
  },
}

function LanguageSwitch() {
  const lang = useLang()
  const t = useT()
  const option = (code: "vi" | "en") => (
    <button
      type="button"
      lang={code}
      aria-pressed={lang === code}
      onClick={() => setLang(code)}
      className={`inline-flex size-11 items-center justify-center rounded-button text-[16px] xl:text-[20px] ${lang === code ? "font-semibold text-ink underline decoration-forest decoration-2 underline-offset-8" : "font-medium text-subtle hover:text-forest"}`}
    >
      {code.toUpperCase()}
    </button>
  )
  return (
    <div role="group" aria-label={t("nav.languageAria")} className="flex shrink-0 items-center max-sm:-space-x-1.5">
      {option("vi")}
      {option("en")}
    </div>
  )
}

export default function Navigation() {
  const route = useHashRoute()
  const lang = useLang()
  const t = useT()
  const [open, setOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<DropdownId | null>(null)
  const [mobileExpanded, setMobileExpanded] = useState<DropdownId | null>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const dropdownTriggers = useRef<Partial<Record<DropdownId, HTMLButtonElement | null>>>({})
  const dropdownRoots = useRef<Partial<Record<DropdownId, HTMLDivElement | null>>>({})

  useEffect(() => {
    setOpen(false)
    setOpenDropdown(null)
    setMobileExpanded(null)
  }, [route.path, route.query, route.anchor])

  useEffect(() => {
    if (!open && !openDropdown) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (openDropdown) {
        setOpenDropdown(null)
        dropdownTriggers.current[openDropdown]?.focus()
      } else {
        setOpen(false)
        setMobileExpanded(null)
        toggle.current?.focus()
      }
    }
    const outside = (event: PointerEvent) => {
      if (openDropdown && !dropdownRoots.current[openDropdown]?.contains(event.target as Node)) {
        setOpenDropdown(null)
      }
      if (open && !header.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("keydown", close)
    document.addEventListener("pointerdown", outside)
    return () => {
      document.removeEventListener("keydown", close)
      document.removeEventListener("pointerdown", outside)
    }
  }, [open, openDropdown])

  // Full height at the top of a page, smaller while reading. The bar is fixed, so nothing below it moves.
  useEffect(() => {
    const onScroll = () => setCompact((was) => window.scrollY > (was ? 8 : 64))
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const closeNavigation = () => {
    setOpen(false)
    setOpenDropdown(null)
    setMobileExpanded(null)
  }

  const link = (item: NavLink | MenuChild, className: string, key?: string) => (
    <a
      key={key}
      href={hrefFor(item)}
      onClick={(event) => {
        closeNavigation()
        followNavLink(event, item)
      }}
      aria-current={route.path === item.path && !item.query && !("section" in item && item.section) && !route.anchor ? "page" : undefined}
      className={className}
    >
      {item.label ? t(item.label) : null}
    </a>
  )

  const desktopDropdown = (id: DropdownId) => {
    const item = dropdowns[id]
    const expanded = openDropdown === id
    const panelColumns = id === "international" ? "grid-cols-3" : "grid-cols-2"
    return (
      <div
        key={id}
        ref={(element) => { dropdownRoots.current[id] = element }}
        className="relative"
        onMouseEnter={() => setOpenDropdown(id)}
        onMouseLeave={() => setOpenDropdown((current) => current === id ? null : current)}
      >
        <div className="flex items-center">
          {link(item.link, navItem)}
          <button
            ref={(element) => { dropdownTriggers.current[id] = element }}
            type="button"
            aria-label={t("nav.showSubmenu", { label: t(item.label) })}
            aria-haspopup="true"
            aria-expanded={expanded}
            aria-controls={`${id}-desktop-panel`}
            onClick={() => setOpenDropdown(expanded ? null : id)}
            className="flex h-10 w-[0.9em] shrink-0 items-center justify-center rounded-button text-subtle hover:text-forest"
          >
            <CaretDown size="0.72em" aria-hidden="true" className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
        {expanded && (
          <div
            id={`${id}-desktop-panel`}
            aria-label={t(item.label)}
            className={`absolute top-full z-50 grid ${panelColumns} gap-1 rounded-panel border border-line bg-paper p-3 shadow-overlay ${id === "international" ? "w-[min(42rem,calc(100vw-2rem))]" : id === "services" ? "right-0 w-72" : "left-0 w-80"}`}
          >
            {item.children.map((child) => link(child, "flex min-h-11 items-center rounded-field px-3 text-[18px] text-body hover:bg-leaf hover:text-forest", `${child.path}-${child.query ?? child.label}`))}
          </div>
        )}
      </div>
    )
  }

  const mobileSection = (id: DropdownId) => {
    const item = dropdowns[id]
    const expanded = mobileExpanded === id
    return (
      <section key={id} className="border-b border-line">
        <div className="flex min-h-14 items-center gap-2">
          {link(item.link, "flex min-h-14 flex-1 items-center text-[22px] font-medium text-ink hover:text-forest")}
          <button
            type="button"
            aria-label={t("nav.showSubmenu", { label: t(item.label) })}
            aria-expanded={expanded}
            aria-controls={`${id}-mobile-panel`}
            onClick={() => setMobileExpanded(expanded ? null : id)}
            className="flex size-11 shrink-0 items-center justify-center rounded-button hover:bg-leaf"
          >
            <CaretDown size={18} aria-hidden="true" className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
        {expanded && (
          <div id={`${id}-mobile-panel`} className={`grid gap-1 pb-3 ${id === "international" ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
            {item.children.map((child) => link(child, "flex min-h-11 items-center rounded-field px-3 text-[18px] text-body hover:bg-leaf hover:text-forest", `${child.path}-${child.query ?? child.label}`))}
          </div>
        )}
      </section>
    )
  }

  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    closeNavigation()
    navigateTo("/", "", { scrollTo: "home" })
  }

  return (
    <header ref={header} className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper text-ink">
      {/* The company name keeps one line. Phones: above the logo and buttons. Computers: beside the logo, with the menu on its own full row. */}
      <div className={`mx-auto grid w-[calc(100%-32px)] gap-x-2 transition-[height,grid-template-rows] duration-200 motion-reduce:transition-none sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4 md:w-[calc(100%-64px)] xl:w-[min(calc(100%-48px),1880px)] xl:gap-x-6 ${compact ? "h-[var(--bar-min)] grid-cols-[auto_minmax(0,1fr)] grid-rows-[30px_42px] sm:grid-rows-[72px] xl:grid-rows-[72px_64px]" : "h-[var(--bar)] grid-cols-[auto_minmax(0,1fr)] grid-rows-[68px_100px] sm:grid-rows-[96px] lg:grid-rows-[128px] xl:grid-rows-[calc(var(--bar)*0.68)_calc(var(--bar)*0.32)]"}`}>
        <a href="#/" aria-label={t("brand.name")} onClick={goHome} className={`col-start-1 self-center rounded-button sm:row-span-1 sm:row-start-1 ${compact ? "row-span-2 row-start-1" : "row-start-2"}`}>
          <img src={logo} alt="" width={396} height={336} className={`aspect-[396/300] w-auto object-cover transition-[height] duration-200 motion-reduce:transition-none ${compact ? "h-[64px] sm:h-[66px]" : "h-[96px] sm:h-[88px] lg:h-[118px] xl:h-[calc(var(--bar)*0.64)]"}`} />
        </a>
        <a href="#/" aria-hidden="true" tabIndex={-1} onClick={goHome} className={`brand-space row-start-1 font-semibold leading-5 tracking-[-0.02em] [--brand-fit:23.5] sm:col-span-1 sm:col-start-2 sm:self-center sm:tracking-normal sm:[--brand-fit:24.5] ${compact ? "col-start-2 self-end text-[14px] sm:text-[15px] xl:text-[22px] xl:leading-[26px]" : "col-span-2 col-start-1 self-end text-[17px] sm:text-[19px] sm:leading-6 lg:text-[24px] lg:leading-[30px] xl:text-[calc(var(--bar)*0.165)] xl:leading-[1.2]"}`}>
          <span className="block"><BrandLine /></span>
          <span className={`brand-details w-fit ${compact ? "hidden sm:block" : "block"}`}>
            <BrandDetails
              secondClass={compact ? "text-[13px] leading-4 xl:text-[16px] xl:leading-5" : "text-[14px] leading-[18px] sm:text-[15px] sm:leading-5 lg:text-[18px] lg:leading-6 xl:text-[calc(var(--bar)*0.105)] xl:leading-[1.35]"}
              licenseClass={compact ? "text-[12px] leading-4 xl:text-[14px] xl:leading-[18px]" : "text-[13px] leading-[18px] tracking-normal lg:text-[15px] lg:leading-5 xl:text-[calc(var(--bar)*0.08)] xl:leading-[1.4]"}
            />
          </span>
        </a>

        <nav aria-label={t("nav.primaryAria")} className="menu-row col-span-3 col-start-1 row-start-2 hidden items-center justify-between border-t border-line xl:flex">
          {desktopDropdown("domestic")}
          {desktopDropdown("international")}
          {link(navLinks[3], navItem)}
          {link(navLinks[4], navItem)}
          {link(navLinks[5], navItem)}
          {desktopDropdown("services")}
          {link(navLinks[7], navItem)}
        </nav>

        <div className="col-start-2 row-start-2 flex items-center justify-self-end sm:col-start-3 sm:row-start-1 xl:gap-3">
          <LanguageSwitch />
          <a href={primaryContact.tel} aria-label={t("common.callContact", { name: primaryContact.name, phone: primaryContact.phone })} title={t("common.callContact", { name: primaryContact.name, phone: primaryContact.phone })} className="hidden size-14 items-center justify-center rounded-button bg-forest text-paper hover:bg-forest-hover xl:flex"><Phone size={26} aria-hidden="true" /></a>
          <button ref={toggle} type="button" aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)} className="-mr-2 flex size-12 shrink-0 items-center justify-center rounded-button hover:bg-leaf xl:hidden">{open ? <X size={30} /> : <List size={30} />}</button>
        </div>
      </div>

      {open && (
        <nav id="mobile-navigation" aria-label={t("nav.mobileAria")} className="max-h-[calc(100dvh-var(--bar))] overflow-y-auto border-t border-line bg-paper xl:hidden">
          <div className="page-container pb-8 pt-2">
            {link(navLinks[0], menuRow)}
            {mobileSection("domestic")}
            {mobileSection("international")}
            {link(navLinks[3], menuRow)}
            {link({ ...navLinks[4], label: "nav.students" }, menuRow)}
            {link(navLinks[5], menuRow)}
            {mobileSection("services")}
            {link(navLinks[7], menuRow)}
            <div className="mt-6">
              <ContactList />
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
