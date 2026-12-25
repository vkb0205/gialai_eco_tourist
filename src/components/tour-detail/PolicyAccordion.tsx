import { Minus, Plus } from "@phosphor-icons/react"

export type PolicyItem = { title: string; body: string }

/** Policy accordions built on native details/summary (keyboard accessible). */
export default function PolicyAccordion({ items }: { items: PolicyItem[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, index) => (
        <details
          key={item.title}
          open={index === 0}
          className="group"
        >
          <summary className="flex min-h-15 cursor-pointer items-center justify-between gap-4 py-3 text-base font-semibold text-ink hover:text-forest">
            {item.title}
            <Plus size={18} aria-hidden="true" className="shrink-0 group-open:hidden" />
            <Minus size={18} aria-hidden="true" className="hidden shrink-0 group-open:block" />
          </summary>
          <p className="t-body whitespace-pre-line pb-6">
            {item.body}
          </p>
        </details>
      ))}
    </div>
  )
}
