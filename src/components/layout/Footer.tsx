import logo from "@/imports/logo.png"
import { followNavLink } from "./Navigation"
import type { NavLink } from "./Navigation"
import { FORM_ID } from "@/components/services/ServiceForm"
import { navigateTo } from "@/lib/useHashRoute"
import { contacts } from "@/data/contacts"
import { useT } from "@/i18n"

const explore: NavLink[] = [
  { label: "footer.domesticTours", path: "/explore", query: "tourGroup=domestic" },
  { label: "footer.internationalTours", path: "/explore", query: "tourGroup=international" },
  { label: "footer.cruises", path: "/explore", query: "tourGroup=special&special=cruise" },
  { label: "footer.studentTours", path: "/explore", query: "tourGroup=special&special=students" },
  { label: "footer.veteranTours", path: "/explore", query: "tourGroup=special&special=veterans" },
  { label: "footer.customTour", path: "/services", query: "service=general" },
  { label: "footer.otherServices", path: "/services" },
]
export default function Footer() {
  const t = useT()
  return <footer className="bg-night pt-12 pb-28 text-footer-text md:pb-8 lg:pt-18"><div className="page-container"><div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_0.8fr_1fr_1.2fr]">
    <div><a href="#/" className="flex min-h-12 items-center gap-4 text-[18px] font-bold leading-[27px] text-white"><img src={logo} alt="" width={396} height={336} className="h-[104px] w-[144px] shrink-0 rounded-photo bg-paper object-cover object-top p-1" /><span className="min-w-0 text-balance">{t("brand.name")}</span></a><p className="mt-5 max-w-sm text-[15px] leading-6 text-footer-muted">{t("footer.description")}</p></div>
    <div><h2 className="footer-v2-heading">{t("footer.exploreHeading")}</h2>{explore.map(link => <a key={link.label} href={`#${link.path}${link.query ? `?${link.query}` : ""}`} onClick={event => { if (link.label === "footer.customTour") { event.preventDefault(); navigateTo("/services", link.query ?? "", { scrollTo: FORM_ID }) } else followNavLink(event, link) }} className="footer-v2-link">{link.label && t(link.label)}</a>)}</div>
    <div><h2 className="footer-v2-heading">{t("footer.aboutHeading")}</h2><a href="#culture" className="footer-v2-link" onClick={event => followNavLink(event, { label: "", path: "/", section: "culture" })}>{t("footer.story")}</a><a href="#about" className="footer-v2-link" onClick={event => followNavLink(event, { label: "", path: "/", section: "about" })}>{t("footer.responsibleTravel")}</a><p className="mt-3 text-[13px] leading-6 text-footer-muted">{t("footer.license")}<br />64-004/2015/TCDL-GPLHQT</p></div>
    <div><h2 className="footer-v2-heading">{t("footer.contactHeading")}</h2>{contacts.map(contact => <a key={contact.tel} href={contact.tel} className="footer-v2-link">{contact.name}: {contact.phone}</a>)}<a href="https://zalo.me/02693760898" className="footer-v2-link">Zalo: Gia Lai Eco Tourist</a><address className="mt-2 text-[15px] not-italic leading-6">{t("footer.address")}</address><a href="mailto:info@gialaiecotourist.com" className="footer-v2-link break-all">info@gialaiecotourist.com</a></div>
  </div><div className="mt-12 border-t border-paper/15 pt-6 text-[13px] leading-[19px] text-footer-muted lg:mt-20">© {new Date().getFullYear()} {t("brand.name")} · Pleiku, Gia Lai</div></div></footer>
}
