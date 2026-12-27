import { licenseNumber } from "@/data/contacts"
import { useT } from "@/i18n"

/**
 * The company name, always on one line: the letters shrink with the space
 * around them instead of wrapping. Give a sentence as `text` to keep the name
 * whole inside it. The parent (or any ancestor) needs the `brand-space` class.
 */
export default function BrandLine({ text }: { text?: string }) {
  const name = useT()("brand.name")
  if (text === undefined) return <span className="brand-line">{name}</span>
  return text.split(name).map((part, index) => (
    <span key={index}>
      {index > 0 && <span className="brand-line">{name}</span>}
      {part}
    </span>
  ))
}

/** The lines under the company name: the English name (Vietnamese pages only) and the tour license. One line each. */
export function BrandDetails({ secondClass, licenseClass }: { secondClass: string; licenseClass: string }) {
  const t = useT()
  const second = t("brand.second")
  return (
    <>
      {second && (
        <span className={`block font-medium ${secondClass}`}>
          <span className="brand-second">{second}</span>
        </span>
      )}
      <span className={`block font-normal text-body ${licenseClass}`}>
        <span className="brand-license">{t("brand.license")} {licenseNumber}</span>
      </span>
    </>
  )
}
