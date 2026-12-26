import { useState } from "react"
import type { FormEvent } from "react"
import { ArrowRight, CaretDown } from "@phosphor-icons/react"
import MediaImage from "@/lib/MediaImage"
import { mediaUrl } from "@/data/siteMedia"

const heroImage = mediaUrl("home/hero.webp") ?? ""
import { navigateTo } from "@/lib/useHashRoute"
import { zaloUrl } from "@/data/contacts"
import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

const regionOptions: { value: string; label: MessageKey }[] = [
  { value: "tay-nguyen", label: "home.region.tayNguyen" },
  { value: "mien-bac", label: "home.region.north" },
  { value: "mien-trung", label: "home.region.central" },
  { value: "mien-nam", label: "home.region.south" },
]
const themeOptions: { value: string; label: MessageKey }[] = [
  { value: "thien-nhien", label: "home.theme.nature" },
  { value: "van-hoa", label: "home.theme.culture" },
  { value: "trekking", label: "home.theme.trekking" },
  { value: "phieu-luu", label: "home.theme.adventure" },
  { value: "am-thuc", label: "home.theme.food" },
  { value: "bien-dao", label: "home.theme.islands" },
]
const durationOptions: { value: string; label: MessageKey }[] = [
  { value: "1", label: "home.duration.oneDay" },
  { value: "2-3", label: "home.duration.twoToThree" },
  { value: "4+", label: "home.duration.fourPlus" },
]

function SearchSelect({
  label,
  name,
  value,
  onChange,
  anyLabel,
  options,
}: {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  anyLabel: string
  options: { value: string; label: MessageKey }[]
}) {
  const t = useT()
  return (
    <label className="relative block min-h-11 flex-1 px-1 lg:px-8">
      <span className="block t-caption font-bold uppercase tracking-wider text-subtle">
        {label}
      </span>
      <select
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 min-h-11 w-full appearance-none bg-transparent pr-6 text-base font-bold text-ink"
      >
        <option value="">{anyLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.label)}
          </option>
        ))}
      </select>
      <CaretDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-1 text-ink lg:right-8"
      />
    </label>
  )
}

export default function HomeHero() {
  const t = useT()
  const [region, setRegion] = useState("")
  const [theme, setTheme] = useState("")
  const [duration, setDuration] = useState("")

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (region) params.set("vung", region)
    if (theme) params.set("theme", theme)
    if (duration) params.set("duration", duration)
    navigateTo("/explore", params.toString())
  }

  return (
    <section id="home" className="relative bg-hero pt-[72px] xl:pt-[88px]">
      <div className="absolute inset-y-0 right-0 hidden w-[55%] lg:block">
        <MediaImage
          src={heroImage} slug="home-hero"
          alt={t("home.hero.altBienHo")}
          width={1600}
          height={900}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <p className="absolute bottom-40 right-20 rounded-photo bg-paper px-4 py-2 t-caption text-ink">
          {t("home.hero.location")}
        </p>
      </div>

      <div className="page-container relative py-12 lg:pb-44 lg:pt-24">
        <div className="hero-copy max-w-[760px]">
          <p className="t-eyebrow !text-clay">{t("home.hero.eyebrow")}</p>
          <h1 className="t-h1 text-ink">
            {t("home.hero.heading")}
          </h1>
          <p className="t-lead mt-5 max-w-[560px] text-body">
            {t("home.hero.description")}
          </p>
          <div className="home-hero-actions mt-8 flex flex-wrap gap-3">
            <a
              href="#/explore"
              onClick={(event) => {
                event.preventDefault()
                navigateTo("/explore")
              }}
              className="btn-primary"
            >
              {t("home.hero.exploreCta")} <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a
              href={zaloUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="btn-outline bg-paper/80"
            >
              {t("home.hero.zaloCta")}
            </a>
          </div>
        </div>

        <figure className="m-0 mt-8 lg:hidden">
          <MediaImage
            src={heroImage} slug="home-hero"
            alt={t("home.hero.altBienHo")}
            width={1600}
            height={900}
            decoding="async"
            className="aspect-[2/1] w-full rounded-photo object-cover"
          />
        </figure>

        <form
          onSubmit={submit}
          aria-label={t("home.hero.searchAria")}
          className="mt-6 flex flex-col gap-4 rounded-panel bg-paper p-5 shadow-search lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:translate-y-1/2 lg:flex-row lg:items-center lg:gap-0 lg:p-6"
        >
          <SearchSelect
            label={t("home.hero.destination")}
            name="vung"
            value={region}
            onChange={setRegion}
            anyLabel={t("home.hero.allRegions")}
            options={regionOptions}
          />
          <span aria-hidden="true" className="hidden h-14 w-px bg-line lg:block" />
          <SearchSelect
            label={t("home.hero.theme")}
            name="theme"
            value={theme}
            onChange={setTheme}
            anyLabel={t("home.hero.allThemes")}
            options={themeOptions}
          />
          <span aria-hidden="true" className="hidden h-14 w-px bg-line lg:block" />
          <SearchSelect
            label={t("home.hero.duration")}
            name="duration"
            value={duration}
            onChange={setDuration}
            anyLabel={t("home.hero.allDurations")}
            options={durationOptions}
          />
          <button type="submit" className="home-search-submit btn-primary lg:ml-8 lg:w-64">
            {t("home.hero.searchAria")}
          </button>
        </form>
      </div>
    </section>
  )
}
