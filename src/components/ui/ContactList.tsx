import { ChatCircleDots } from "@phosphor-icons/react"
import { contacts, zaloUrl } from "@/data/contacts"
import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

/** Zalo as the main action, then one row per adviser with a number to tap (unless hidden). */
export default function ContactList({
  zaloLabel = "common.zalo",
  showPeople = true,
  children,
}: {
  zaloLabel?: MessageKey
  showPeople?: boolean
  /** Extra action shown between Zalo and the phone numbers. */
  children?: React.ReactNode
}) {
  const t = useT()
  return (
    <div>
      <div className="grid gap-3">
        <a href={zaloUrl} target="_blank" rel="noreferrer noopener" className="btn-primary">
          <ChatCircleDots size={20} aria-hidden="true" />
          {t(zaloLabel)}
        </a>
        {children}
      </div>
      {showPeople && (
        <ul className="m-0 mt-4 list-none divide-y divide-ink/10 p-0">
          {contacts.map((contact) => (
            <li key={contact.tel}>
              <a
                href={contact.tel}
                aria-label={t("common.callContact", { name: contact.name, phone: contact.phone })}
                className="flex min-h-13 items-center justify-between gap-4 py-2 text-ink hover:text-forest"
              >
                <span>{contact.name}</span>
                <span className="font-semibold tabular-nums">{contact.phone}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
