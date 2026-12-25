import logo from "@/imports/logo.png"
import { followNavLink, hrefFor } from "./Navigation"
import type { NavLink } from "./Navigation"
import { FORM_ID } from "@/components/services/ServiceForm"
import { navigateTo } from "@/lib/useHashRoute"
import { contacts, zaloUrl } from "@/data/contacts"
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
const about: NavLink[] = [
  { label: "footer.story", path: "/", section: "story" },
  { label: "footer.responsibleTravel", path: "/", section: "about" },
]

const heading = "mb-3 text-[14px] font-semibold leading-[22px] text-ink"
const item = "flex min-h-9 items-center text-[15px] leading-6 text-body hover:text-forest"

export default function Footer() {
  const t = useT()
  return (
    <footer className="border-t border-line bg-paper pb-28 pt-14 md:pb-10 lg:pt-20">
      <div className="page-container">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1.2fr] lg:gap-8">
          <div>
            <a href="#/" className="flex items-center gap-4 text-base font-semibold leading-6 text-ink">
              <img src={logo} alt="" width={396} height={336} className="aspect-[396/284] h-[88px] w-auto shrink-0 object-cover object-top" />
              <span className="min-w-0 max-w-[14rem] text-balance">{t("brand.name")}</span>
            </a>
            <p className="m-0 mt-5 max-w-sm text-[15px] leading-6 text-body">{t("footer.description")}</p>
          </div>

          <div>
            <h2 className={heading}>{t("footer.exploreHeading")}</h2>
            {explore.map((link) => (
              <a
                key={link.label}
                href={hrefFor(link)}
                onClick={(event) => {
                  if (link.label === "footer.customTour") {
                    event.preventDefault()
                    navigateTo("/services", link.query ?? "", { scrollTo: FORM_ID })
                  } else followNavLink(event, link)
                }}
                className={item}
              >
                {link.label && t(link.label)}
              </a>
            ))}
          </div>

          <div>
            <h2 className={heading}>{t("footer.aboutHeading")}</h2>
            {about.map((link) => (
              <a key={link.label} href={hrefFor(link)} onClick={(event) => followNavLink(event, link)} className={item}>
                {link.label && t(link.label)}
              </a>
            ))}
            <p className="t-small mt-3">
              {t("footer.license")}
              <br />
              64-004/2015/TCDL-GPLHQT
            </p>
          </div>

          <div>
            <h2 className={heading}>{t("footer.contactHeading")}</h2>
            {contacts.map((contact) => (
              <a key={contact.tel} href={contact.tel} className={item}>
                {contact.name}: {contact.phone}
              </a>
            ))}
            <a href={zaloUrl} className={item}>Zalo: Gia Lai Eco Tourist</a>
            <a href="mailto:info@gialaiecotourist.com" className={`${item} break-all`}>info@gialaiecotourist.com</a>
            <address className="mt-1.5 text-[15px] not-italic leading-6 text-body">{t("footer.address")}</address>
          </div>
        </div>
        <p className="t-small mt-12 border-t border-line pt-6 lg:mt-16">
          © {new Date().getFullYear()} {t("brand.name")} · Pleiku, Gia Lai
        </p>
      </div>
    </footer>
  )
}
