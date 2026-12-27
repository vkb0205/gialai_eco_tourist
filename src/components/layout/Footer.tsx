import logo from "@/imports/logo.png"
import { followNavLink, hrefFor } from "./Navigation"
import type { NavLink } from "./Navigation"
import { FORM_ID } from "@/components/services/ServiceForm"
import { navigateTo } from "@/lib/useHashRoute"
import { contacts, email, emailUrl } from "@/data/contacts"
import BrandLine, { BrandDetails } from "@/components/ui/BrandLine"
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
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1fr_1fr_1.5fr] xl:grid-cols-[1.8fr_1fr_1fr_1.5fr] xl:gap-8">
          <div className="brand-space sm:col-span-2 md:col-span-3 xl:col-span-1">
            <a href="#/" className="block text-base font-semibold leading-6 text-ink">
              <img src={logo} alt="" width={396} height={336} className="h-[112px] w-auto" />
              <span className="mt-4 block"><BrandLine /></span>
              <BrandDetails secondClass="mt-0.5 text-[15px] leading-6" licenseClass="text-[14px] leading-[22px]" />
            </a>
            <p className="m-0 mt-3 max-w-sm text-[15px] leading-6 text-body">{t("footer.description")}</p>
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
          </div>

          <div>
            <h2 className={heading}>{t("footer.contactHeading")}</h2>
            {contacts.map((contact) => (
              <a key={contact.tel} href={contact.tel} className={item}>
                {contact.name}: {contact.phone}
              </a>
            ))}
            {contacts.map((contact) => (
              <a key={contact.zalo} href={contact.zalo} className={item}>Zalo: {contact.name}</a>
            ))}
            <a href={emailUrl} className="block w-fit whitespace-nowrap py-1.5 text-[15px] leading-6 text-body hover:text-forest">
              Email: {email.to}
              <br />
              {t("footer.cc")}: {email.cc}
            </a>
            <address className="mt-1.5 text-[15px] not-italic leading-6 text-body">{t("footer.address")}</address>
          </div>
        </div>
        <p className="t-small brand-space mt-12 border-t border-line pt-6 lg:mt-16">
          <span className="block sm:inline"><BrandLine /></span>{" "}
          <span className="hidden sm:inline">· </span>© {new Date().getFullYear()} · Pleiku, Gia Lai
        </p>
      </div>
    </footer>
  )
}
