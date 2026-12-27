import BrandLine from "@/components/ui/BrandLine"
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
    17px is the most that keeps all seven on one line at 1280; there is room for 18px from 1344. */
const navItem =
  "flex min-h-10 items-center whitespace-nowrap text-[17px] font-medium leading-6 text-ink hover:text-forest aria-[current=page]:text-forest min-[1344px]:text-[18px]"
/** Row in the phone menu. */
const menuRow = "flex min-h-13 items-center border-b border-line text-lg font-medium text-ink hover:text-forest"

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
      className={`inline-flex size-11 items-center justify-center rounded-button text-[14px] ${lang === code ? "font-semibold text-ink underline decoration-forest decoration-2 underline-offset-8" : "font-medium text-subtle hover:text-forest"}`}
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
            className="flex h-10 w-5 shrink-0 items-center justify-center rounded-button text-subtle hover:text-forest"
          >
            <CaretDown size={14} aria-hidden="true" className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
        {expanded && (
          <div
            id={`${id}-desktop-panel`}
            aria-label={t(item.label)}
            className={`absolute top-full z-50 grid ${panelColumns} gap-1 rounded-panel border border-line bg-paper p-3 shadow-overlay ${id === "international" ? "w-[min(42rem,calc(100vw-2rem))]" : id === "services" ? "right-0 w-72" : "left-0 w-80"}`}
          >
            {item.children.map((child) => link(child, "flex min-h-11 items-center rounded-field px-3 text-[17px] text-body hover:bg-leaf hover:text-forest", `${child.path}-${child.query ?? child.label}`))}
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
        <div className="flex min-h-13 items-center gap-2">
          {link(item.link, "flex min-h-13 flex-1 items-center text-lg font-medium text-ink hover:text-forest")}
          <button
            type="button"
            aria-label={t("nav.showSubmenu", { label: t(item.label) })}
            aria-expanded={expanded}
            aria-controls={`${id}-mobile-panel`}
            onClick={() => setMobileExpanded(expanded ? null : id)}
            className="flex size-11 shrink-0 items-center justify-center rounded-button hover:bg-leaf"
          >
            <CaretDown size={16} aria-hidden="true" className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
        {expanded && (
          <div id={`${id}-mobile-panel`} className={`grid gap-1 pb-3 ${id === "international" ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
            {item.children.map((child) => link(child, "flex min-h-11 items-center rounded-field px-3 text-[17px] text-body hover:bg-leaf hover:text-forest", `${child.path}-${child.query ?? child.label}`))}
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
      {/* The company name keeps one line: above the buttons on phones, above the menu on computers. */}
      <div className="mx-auto grid h-[72px] w-[min(calc(100%-32px),1360px)] grid-cols-[auto_minmax(0,1fr)] grid-rows-[30px_42px] gap-x-2 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-rows-[72px] sm:gap-x-3 md:w-[min(calc(100%-64px),1360px)] xl:h-[88px] xl:grid-rows-[46px_42px] xl:gap-x-5">
        <a href="#/" aria-label={t("brand.name")} onClick={goHome} className="row-span-2 self-center rounded-button sm:row-span-1 xl:row-span-2">
          <img src={logo} alt="" width={396} height={336} className="aspect-[396/300] h-[64px] w-auto object-cover sm:h-[66px] xl:h-[84px]" />
        </a>
        <a href="#/" aria-hidden="true" tabIndex={-1} onClick={goHome} className="brand-space self-end [--brand-fit:23] sm:[--brand-fit:24] text-[14px] font-semibold leading-5 tracking-[-0.02em] sm:self-center sm:text-[15px] sm:tracking-normal xl:text-[20px]">
          <BrandLine />
        </a>

        <nav aria-label={t("nav.primaryAria")} className="col-span-2 col-start-2 row-start-2 hidden items-center gap-[18px] xl:flex min-[1344px]:gap-5 min-[1440px]:gap-7">
          {desktopDropdown("domestic")}
          {desktopDropdown("international")}
          {link(navLinks[3], navItem)}
          {link(navLinks[4], navItem)}
          {link(navLinks[5], navItem)}
          {desktopDropdown("services")}
          {link(navLinks[7], navItem)}
        </nav>

        <div className="col-start-2 row-start-2 flex items-center justify-self-end sm:col-start-3 sm:row-start-1 xl:gap-2">
          <LanguageSwitch />
          <a href={primaryContact.tel} aria-label={t("common.callContact", { name: primaryContact.name, phone: primaryContact.phone })} title={t("common.callContact", { name: primaryContact.name, phone: primaryContact.phone })} className="hidden size-10 items-center justify-center rounded-button bg-forest text-paper hover:bg-forest-hover xl:flex"><Phone size={18} aria-hidden="true" /></a>
          <button ref={toggle} type="button" aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)} className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-button hover:bg-leaf xl:hidden">{open ? <X size={24} /> : <List size={24} />}</button>
        </div>
      </div>

      {open && (
        <nav id="mobile-navigation" aria-label={t("nav.mobileAria")} className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-paper xl:hidden">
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
