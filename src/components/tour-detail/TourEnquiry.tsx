import { FORM_ID } from "@/components/services/ServiceForm"
import { navigateTo } from "@/lib/useHashRoute"
import { useT } from "@/i18n"

export default function TourEnquiry({ slug }: { slug: string }) {
  const t = useT()
  const query = new URLSearchParams({ service: "general", tour: slug }).toString()

  return (
    <section
      id="tour-enquiry"
      aria-labelledby="tour-enquiry-title"
      className="scroll-mt-40 rounded-card bg-sky p-4 md:p-6"
    >
      <h2 id="tour-enquiry-title" className="m-0 text-[22px] font-bold text-ink">
        {t("tour.enquiry.title")}
      </h2>
      <p className="m-0 mt-3 text-sm leading-6 text-body">
        {t("tour.enquiry.description")}
      </p>
      <a
        href={`#/services?${query}`}
        onClick={(event) => {
          event.preventDefault()
          navigateTo("/services", query, { scrollTo: FORM_ID })
        }}
        className="btn-primary mt-5 w-full"
      >
        {t("common.sendEnquiry")}
      </a>
    </section>
  )
}
