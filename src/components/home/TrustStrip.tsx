import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

const items: { value: MessageKey; label: MessageKey; tone: string }[] = [
  { value: "home.trust.12Years", label: "home.trust.highlandsLabel", tone: "text-forest" },
  {
    value: "home.trust.maxGuests",
    label: "home.trust.smallGroupsLabel",
    tone: "text-lake",
  },
  {
    value: "home.trust.localGuides",
    label: "home.trust.localGuidesLabel",
    tone: "text-clay",
  },
  {
    value: "home.trust.replyTime",
    label: "home.trust.replyLabel",
    tone: "text-forest",
  },
]

export default function TrustStrip() {
  const t = useT()
  return (
    <section
      aria-label={t("home.trust.aria")}
      className="page-container pt-12 lg:pt-28"
    >
      <ul className="m-0 grid list-none grid-cols-1 gap-6 border-b border-line p-0 pb-12 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.value}>
            <strong
              className={`block text-[20px] font-bold leading-[30px] ${item.tone}`}
            >
              {t(item.value)}
            </strong>
            <span className="mt-1 block text-sm leading-[21px] text-subtle">
              {t(item.label)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
