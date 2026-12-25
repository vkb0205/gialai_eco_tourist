import { zaloUrl } from "@/data/contacts"
import { useT } from "@/i18n"

export default function CustomTourBanner() {
  const t = useT()
  return (
    <aside
      aria-labelledby="custom-tour-title"
      className="flex flex-col gap-6 rounded-panel bg-mist p-6 md:flex-row md:items-center md:justify-between md:p-10"
    >
      <div>
        <h2 id="custom-tour-title" className="t-h3">
          {t("explore.custom.title")}
        </h2>
        <p className="t-body mt-2">{t("explore.custom.description")}</p>
      </div>
      <a href={zaloUrl} target="_blank" rel="noopener noreferrer" className="btn-outline shrink-0">
        {t("explore.custom.zalo")}
      </a>
    </aside>
  )
}
