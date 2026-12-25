import { ArrowRight } from "@phosphor-icons/react"
import MediaImage from "@/lib/MediaImage"
import { mediaUrl } from "@/data/siteMedia"
import { navigateTo } from "@/lib/useHashRoute"
import { useT } from "@/i18n"

const festivalImage = mediaUrl("home/festival.webp") ?? ""

export default function CultureStory() {
  const t = useT()
  return (
    <section id="story" aria-labelledby="culture-title" className="section page-container">
      <figure className="photo m-0 aspect-[2/1]">
        <MediaImage
          src={festivalImage}
          slug="home-festival"
          alt={t("home.culture.imageAlt")}
          width={2835}
          height={1418}
          loading="lazy"
          decoding="async"
        />
      </figure>
      <div className="mt-8 grid gap-4 lg:mt-12 lg:grid-cols-12 lg:gap-8">
        <h2 id="culture-title" className="t-h2 lg:col-span-5">
          {t("home.culture.heading")}
        </h2>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="t-body">{t("home.culture.description")}</p>
          <p className="t-body mt-4">{t("home.culture.respectNote")}</p>
          <a
            href="#/explore?theme=van-hoa"
            onClick={(event) => {
              event.preventDefault()
              navigateTo("/explore", "theme=van-hoa")
            }}
            className="text-link mt-4"
          >
            {t("home.culture.readMore")} <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
