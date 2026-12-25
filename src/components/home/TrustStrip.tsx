import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

const items: { value: MessageKey; label: MessageKey }[] = [
  { value: "home.trust.12Years", label: "home.trust.highlandsLabel" },
  { value: "home.trust.maxGuests", label: "home.trust.smallGroupsLabel" },
  { value: "home.trust.localGuides", label: "home.trust.localGuidesLabel" },
  { value: "home.trust.replyTime", label: "home.trust.replyLabel" },
]

export default function TrustStrip() {
  const t = useT()
  return (
    <section aria-label={t("home.trust.aria")} className="page-container pt-10 lg:pt-14">
      <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-8 p-0 lg:grid-cols-4 lg:gap-x-8">
        {items.map((item) => (
          <li key={item.value}>
            <strong className="t-h3 block">{t(item.value)}</strong>
            <span className="t-small mt-1 block max-w-[15rem]">{t(item.label)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
