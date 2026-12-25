import { FORM_ID } from "@/components/services/ServiceForm"
import { navigateTo } from "@/lib/useHashRoute"
import { contacts } from "@/data/contacts"
import { useT } from "@/i18n"

export default function ContactBand() {
  const t = useT()
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="bg-sunlight py-16 lg:py-24"
    >
      <div className="page-container">
        <h2
          id="contact-title"
          className="max-w-[720px] text-[28px] font-bold leading-[36px] text-ink lg:text-[32px] lg:leading-[42px]"
        >
          {t("home.contact.heading")}
        </h2>
        <p className="mt-5 max-w-[600px] text-base leading-[26px] text-body">
          {t("home.contact.description")}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href="https://zalo.me/02693760898"
            target="_blank"
            rel="noreferrer noopener"
            className="btn-primary min-h-14 min-w-[220px] justify-center"
          >
            {t("home.contact.zalo")}
          </a>
          {contacts.map((contact) => (
            <a
              key={contact.tel}
              href={contact.tel}
              className="btn-blue min-h-14 min-w-[260px] justify-center"
            >
              {t("common.callContact", { name: contact.name, phone: contact.phone })}
            </a>
          ))}
          <a
            href="#/services?service=general"
            onClick={(event) => {
              event.preventDefault()
              navigateTo("/services", "service=general", { scrollTo: FORM_ID })
            }}
            className="btn-outline min-h-14 min-w-[240px] justify-center bg-transparent"
          >
            {t("home.contact.enquiry")}
          </a>
        </div>
      </div>
    </section>
  )
}
