import { useT } from "@/i18n"

const reasons = [
  {
    number: "01",
    title: "home.why.localGuide.title",
    mobileTitle: "home.why.localGuide.mobileTitle",
    body: "home.why.localGuide.body",
    mobileBody: "home.why.localGuide.mobileBody",
  },
  {
    number: "02",
    title: "home.why.smallGroups.title",
    mobileTitle: "home.why.smallGroups.title",
    body: "home.why.smallGroups.body",
    mobileBody: "home.why.smallGroups.mobileBody",
  },
  {
    number: "03",
    title: "home.why.responsible.title",
    mobileTitle: "home.why.responsible.title",
    body: "home.why.responsible.body",
    mobileBody: "home.why.responsible.mobileBody",
  },
] as const

export default function WhyUs() {
  const t = useT()
  return (
    <section
      id="about"
      aria-labelledby="why-title"
      className="bg-sky py-16 lg:py-24"
    >
      <div className="page-container grid gap-10 lg:grid-cols-[1fr_1px_1.4fr] lg:gap-12">
        <div>
          <p className="t-eyebrow !text-lake">{t("home.why.eyebrow")}</p>
          <h2
            id="why-title"
            className="text-[28px] font-bold leading-[36px] text-ink lg:text-[32px] lg:leading-[42px]"
          >
            {t("home.why.title")}
          </h2>
          <p className="mt-5 text-base leading-[26px] text-body">
            {t("home.why.description")}
          </p>
        </div>

        <div aria-hidden="true" className="hidden bg-lake/20 lg:block" />

        <ol className="m-0 list-none p-0">
          {reasons.map((reason) => (
            <li
              key={reason.number}
              className="flex gap-5 border-lake/20 py-6 first:pt-0 not-first:border-t lg:gap-8 lg:py-7"
            >
              <span
                aria-hidden="true"
                className="w-12 shrink-0 text-[28px] font-bold leading-tight text-lake lg:w-14 lg:text-[32px] lg:leading-[42px]"
              >
                {reason.number}
              </span>
              <div>
                <h3 className="text-lg font-bold leading-[27px] text-ink lg:text-[20px] lg:leading-[30px]">
                  <span className="hidden lg:inline">{t(reason.title)}</span>
                  <span className="lg:hidden">{t(reason.mobileTitle)}</span>
                </h3>
                <p className="mt-2 text-sm leading-[22px] text-body lg:text-base lg:leading-[26px]">
                  <span className="hidden lg:inline">{t(reason.body)}</span>
                  <span className="lg:hidden">{t(reason.mobileBody)}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
