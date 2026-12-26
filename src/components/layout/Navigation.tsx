import { useEffect, useRef, useState } from "react"
import { CaretDown, List, Phone, X } from "@phosphor-icons/react"
import logo from "@/imports/logo.png"
import { navigateTo, useHashRoute } from "@/lib/useHashRoute"
import type { RoutePath } from "@/lib/useHashRoute"
import { FORM_ID } from "@/components/services/ServiceForm"
import { contacts, primaryContact } from "@/data/contacts"
import { setLang, useLang, useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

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

function LanguageSwitch({ tourDetail }: { tourDetail: boolean }) {
  const lang = useLang()
  const t = useT()
  const option = (code: "vi" | "en") => (
    <button
      type="button"
      lang={code}
      aria-pressed={lang === code}
      onClick={() => setLang(code)}
      className={`inline-flex h-full min-w-8 items-center justify-center px-1.5 leading-5 ${lang === code ? "text-ink" : "text-subtle hover:text-forest"}`}
    >
      {code.toUpperCase()}
    </button>
  )
  return (
    <div
      role="group"
      aria-label={t("nav.languageAria")}
      className={`flex shrink-0 items-center justify-center rounded-button border border-ink/25 text-[14px] font-bold ${tourDetail ? "h-12 w-[76px] xl:h-11" : "h-11 w-[76px]"}`}
    >
      {option("vi")}
      <span aria-hidden="true" className="text-subtle">/</span>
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
  const tourDetail = route.path === "/tour"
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
          {link(item.link, "nav-link flex min-h-11 items-center px-1 text-xs leading-4 font-semibold whitespace-nowrap hover:text-forest min-[1400px]:text-sm")}
          <button
            ref={(element) => { dropdownTriggers.current[id] = element }}
            type="button"
            aria-label={t("nav.showSubmenu", { label: t(item.label) })}
            aria-haspopup="true"
            aria-expanded={expanded}
            aria-controls={`${id}-desktop-panel`}
            onClick={() => setOpenDropdown(expanded ? null : id)}
            className="flex h-8 w-6 shrink-0 items-center justify-center rounded-button hover:bg-leaf focus-visible:outline-2 focus-visible:outline-forest"
          >
            <CaretDown size={13} aria-hidden="true" className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
        {expanded && (
          <div
            id={`${id}-desktop-panel`}
            aria-label={t(item.label)}
            className={`absolute top-full z-50 mt-1 grid ${panelColumns} gap-1 rounded-panel border border-line bg-paper p-3 shadow-search ${id === "international" ? "w-[min(42rem,calc(100vw-2rem))]" : id === "services" ? "right-0 w-72" : "left-0 w-80"}`}
          >
            {item.children.map((child) => link(child, "flex min-h-10 items-center rounded-field px-3 text-sm text-body hover:bg-leaf/60 hover:text-forest", `${child.path}-${child.query ?? child.label}`))}
          </div>
        )}
      </div>
    )
  }

  const mobileSection = (id: DropdownId) => {
    const item = dropdowns[id]
    const expanded = mobileExpanded === id
    return (
      <section key={id} className="border-b border-line pb-2">
        <div className="flex min-h-11 items-center gap-2">
          {link(item.link, "flex min-h-11 flex-1 items-center text-base font-semibold text-ink hover:text-forest")}
          <button
            type="button"
            aria-label={t("nav.showSubmenu", { label: t(item.label) })}
            aria-expanded={expanded}
            aria-controls={`${id}-mobile-panel`}
            onClick={() => setMobileExpanded(expanded ? null : id)}
            className="flex size-10 shrink-0 items-center justify-center rounded-button hover:bg-leaf focus-visible:outline-2 focus-visible:outline-forest"
          >
            <CaretDown size={16} aria-hidden="true" className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
        {expanded && (
          <div id={`${id}-mobile-panel`} className={`grid gap-1 pl-3 ${id === "international" ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
            {item.children.map((child) => link(child, "flex min-h-10 items-center rounded-field px-3 text-sm text-body hover:bg-leaf/60 hover:text-forest", `${child.path}-${child.query ?? child.label}`))}
          </div>
        )}
      </section>
    )
  }

  return (
    <header ref={header} className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper text-ink">
      <div className="page-container flex h-[72px] items-center justify-between gap-2 xl:h-[88px] xl:w-[min(calc(100%-48px),1400px)]! 2xl:gap-4">
        <a href="#/" onClick={(event) => { event.preventDefault(); closeNavigation(); navigateTo("/", "", { scrollTo: "home" }) }} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 2xl:gap-3">
          <img src={logo} alt="" width={396} height={336} className="aspect-[396/300] h-[64px] w-auto shrink-0 object-cover sm:h-[66px] xl:h-[84px]" />
          <span className="min-w-0"><span className={`block font-bold text-balance ${lang === "vi" ? "text-[11px] leading-[14px] sm:text-sm sm:leading-5 xl:text-xs xl:leading-4 min-[1400px]:text-[13px] min-[1400px]:leading-[18px]" : "text-xs leading-4 sm:text-base sm:leading-5 xl:text-sm xl:leading-[18px]"}`}>{t("brand.name")}</span><span className="mt-1 hidden text-[10px] font-bold tracking-wider text-subtle 2xl:block">{t("nav.brandTagline")}</span></span>
        </a>

        <nav aria-label={t("nav.primaryAria")} className="hidden shrink-0 items-center justify-center gap-0.5 xl:flex 2xl:gap-1">
          {link(navLinks[0], "nav-link flex min-h-11 items-center px-1 text-xs font-semibold whitespace-nowrap hover:text-forest min-[1400px]:text-sm")}
          {desktopDropdown("domestic")}
          {desktopDropdown("international")}
          {link(navLinks[3], "nav-link flex min-h-11 items-center px-1 text-xs font-semibold whitespace-nowrap hover:text-forest min-[1400px]:text-sm")}
          {link(navLinks[4], "nav-link flex min-h-11 items-center px-1 text-xs font-semibold whitespace-nowrap hover:text-forest min-[1400px]:text-sm")}
          {link(navLinks[5], "nav-link flex min-h-11 items-center px-1 text-xs font-semibold whitespace-nowrap hover:text-forest min-[1400px]:text-sm")}
          {desktopDropdown("services")}
          {link(navLinks[7], "nav-link flex min-h-11 items-center px-1 text-xs font-semibold whitespace-nowrap hover:text-forest min-[1400px]:text-sm")}
        </nav>

        <div className="flex shrink-0 items-center gap-2 2xl:gap-2">
          <LanguageSwitch tourDetail={tourDetail} />
          <a href={primaryContact.tel} aria-label={t("common.callContact", { name: primaryContact.name, phone: primaryContact.phone })} title={t("common.callContact", { name: primaryContact.name, phone: primaryContact.phone })} className="hidden size-11 items-center justify-center rounded-button bg-forest text-white 2xl:flex"><Phone size={18} aria-hidden="true" /></a>
          <button ref={toggle} type="button" aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)} className={`flex shrink-0 items-center justify-center rounded-button hover:bg-leaf xl:hidden ${tourDetail ? "h-12 w-12" : "h-11 w-11"}`}>{open ? <X size={24} /> : <List size={24} />}</button>
        </div>
      </div>

      {open && (
        <nav id="mobile-navigation" aria-label={t("nav.mobileAria")} className="page-container grid max-h-[calc(100vh-72px)] gap-2 overflow-y-auto border-t border-line bg-paper py-4 shadow-card xl:hidden">
          {link(navLinks[0], "flex min-h-11 items-center border-b border-line text-base font-semibold text-ink hover:text-forest")}
          {mobileSection("domestic")}
          {mobileSection("international")}
          {link(navLinks[3], "flex min-h-11 items-center border-b border-line text-base font-semibold text-ink hover:text-forest")}
          {link({ ...navLinks[4], label: "nav.students" }, "flex min-h-11 items-center border-b border-line text-base font-semibold text-ink hover:text-forest")}
          {link(navLinks[5], "flex min-h-11 items-center border-b border-line text-base font-semibold text-ink hover:text-forest")}
          {mobileSection("services")}
          {link(navLinks[7], "flex min-h-11 items-center text-base font-semibold text-ink hover:text-forest")}
          {contacts.map((contact) => <a key={contact.tel} href={contact.tel} className="btn-primary mt-2">{t("common.callContact", { name: contact.name, phone: contact.phone })}</a>)}
        </nav>
      )}
    </header>
  )
}
