import { ArrowRight } from "@phosphor-icons/react"
import MediaImage from "@/lib/MediaImage"
import { mediaUrl } from "@/data/siteMedia"

const festivalImage = mediaUrl("home/festival.webp") ?? ""
import { navigateTo } from "@/lib/useHashRoute"
import { useT } from "@/i18n"

export default function CultureStory() {
  const t = useT()
  return (
    <section
      id="story"
      aria-labelledby="culture-title"
      className="page-container py-16 lg:py-24"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[680fr_520fr] lg:gap-20">
        <figure className="m-0">
          <MediaImage
            src={festivalImage} slug="home-festival"
            alt={t("home.culture.imageAlt")}
            width={2835}
            height={1418}
            loading="lazy"
            decoding="async"
            className="aspect-[17/10] w-full rounded-photo object-cover shadow-card"
          />
        </figure>
        <div>
          <p className="t-eyebrow !text-clay">{t("home.culture.eyebrow")}</p>
          <h2
            id="culture-title"
            className="text-[28px] font-bold leading-[36px] text-ink lg:text-[32px] lg:leading-[42px]"
          >
            {t("home.culture.heading")}
          </h2>
          <p className="mt-5 text-base leading-[26px] text-body">
            {t("home.culture.description")}
          </p>
          <p className="mt-4 text-base leading-[26px] text-body">
            {t("home.culture.respectNote")}
          </p>
          <a
            href="#/explore?theme=van-hoa"
            onClick={(event) => {
              event.preventDefault()
              navigateTo("/explore", "theme=van-hoa")
            }}
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-[15px] font-bold text-forest hover:text-forest-hover"
          >
            {t("home.culture.readMore")}{" "}
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
