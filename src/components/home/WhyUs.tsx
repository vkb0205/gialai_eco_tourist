import { useT } from "@/i18n"

const reasons = [
  { title: "home.why.localGuide.title", body: "home.why.localGuide.body" },
  { title: "home.why.smallGroups.title", body: "home.why.smallGroups.body" },
  { title: "home.why.responsible.title", body: "home.why.responsible.body" },
] as const

export default function WhyUs() {
  const t = useT()
  return (
    <section id="about" aria-labelledby="why-title" className="section bg-mist">
      <div className="page-container grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 id="why-title" className="t-h2">
            {t("home.why.title")}
          </h2>
          <p className="t-body mt-4">{t("home.why.description")}</p>
        </div>
        <ul className="m-0 list-none divide-y divide-ink/10 p-0 lg:col-span-6 lg:col-start-7">
          {reasons.map((reason) => (
            <li key={reason.title} className="py-6 first:pt-0 last:pb-0 lg:py-8">
              <h3 className="t-h3">{t(reason.title)}</h3>
              <p className="t-body mt-2">{t(reason.body)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
