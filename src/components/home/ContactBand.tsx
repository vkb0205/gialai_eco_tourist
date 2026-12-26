import { FORM_ID } from "@/components/services/ServiceForm"
import ContactList from "@/components/ui/ContactList"
import { navigateTo } from "@/lib/useHashRoute"
import { useT } from "@/i18n"

export default function ContactBand() {
  const t = useT()
  return (
    <section id="contact" aria-labelledby="contact-title" className="section bg-leaf">
      <div className="page-container grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="lg:col-span-6">
          <h2 id="contact-title" className="t-h2">
            {t("home.contact.heading")}
          </h2>
          <p className="t-lead mt-4 max-w-[34rem]">{t("home.contact.description")}</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <ContactList zaloLabel="home.contact.zalo" showPeople={false}>
            <a
              href="#/services?service=general"
              onClick={(event) => {
                event.preventDefault()
                navigateTo("/services", "service=general", { scrollTo: FORM_ID })
              }}
              className="btn-outline"
            >
              {t("home.contact.enquiry")}
            </a>
          </ContactList>
        </div>
      </div>
    </section>
  )
}
