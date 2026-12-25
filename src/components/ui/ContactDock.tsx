import { ChatCircleDots, Phone } from "@phosphor-icons/react"
import { FORM_ID } from "@/components/services/ServiceForm"
import { navigateTo } from "@/lib/useHashRoute"
import { contacts, primaryContact, zaloUrl } from "@/data/contacts"
import { useT } from "@/i18n"

/** Phone-only contact bar: the three ways to reach the agency, always in reach. */
export default function ContactDock({
  variant = "default",
  tourSlug,
}: {
  variant?: "default" | "tour"
  tourSlug?: string
}) {
  const t = useT()
  const enquiryQuery = tourSlug
    ? `service=general&tour=${encodeURIComponent(tourSlug)}`
    : "service=general"
  const button = "btn-compact !gap-1.5 !px-2"

  return (
    <aside
      aria-label={t("tour.detail.quickContact")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-[1fr_1fr_1.25fr] gap-2">
        <a href={zaloUrl} target="_blank" rel="noreferrer noopener" className={`btn-primary ${button}`}>
          <ChatCircleDots size={19} aria-hidden="true" />
          Zalo
        </a>
        <a
          href={primaryContact.tel}
          aria-label={t("common.callContact", { name: primaryContact.name, phone: primaryContact.phone })}
          className={`btn-outline ${button}`}
        >
          <Phone size={19} aria-hidden="true" />
          {t("common.call")}
        </a>
        <a
          href={`#/services?${enquiryQuery}`}
          onClick={(event) => {
            event.preventDefault()
            navigateTo("/services", enquiryQuery, { scrollTo: FORM_ID })
          }}
          className={`btn-outline ${button}`}
        >
          {t("common.sendRequest")}
        </a>
      </div>
      {variant === "tour" && (
        <p className="m-0 mt-1 flex flex-wrap justify-center gap-x-4 text-[13px] leading-5 text-subtle">
          {contacts.map((contact) => (
            <a key={contact.tel} href={contact.tel} className="whitespace-nowrap py-1">
              {contact.name} {contact.phone}
            </a>
          ))}
        </p>
      )}
    </aside>
  )
}
