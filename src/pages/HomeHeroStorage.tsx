import { useState } from "react"
import type { FormEvent } from "react"
import { CaretDown, MagnifyingGlass } from "@phosphor-icons/react"
import HeroPhotos from "@/components/home/HeroPhotos"
import { zaloUrl } from "@/data/contacts"
import { navigateTo } from "@/lib/useHashRoute"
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
    <label className="relative block flex-1 border-b border-line pb-1 lg:border-b-0 lg:border-l lg:pb-0 lg:pl-6 lg:first:border-l-0 lg:first:pl-0">
      <span className="t-small block">{label}</span>
      <select
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full cursor-pointer appearance-none rounded-field bg-transparent pr-8 text-base font-semibold text-ink"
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
        className="pointer-events-none absolute bottom-4 right-1 text-ink lg:bottom-3.5 lg:right-6"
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
    <section id="home" className="pt-[72px] xl:pt-[88px]">
      <HeroPhotos />

      <div className="page-container pt-4 lg:pt-6">
        <div className="lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-16">
          <h1 className="t-h1 lg:text-[44px] lg:leading-[54px]">{t("home.hero.heading")}</h1>
          <div>
            <p className="t-body mt-3 lg:mt-2">{t("home.hero.description")}</p>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-5">
              <a
                href="#/explore"
                onClick={(event) => {
                  event.preventDefault()
                  navigateTo("/explore")
                }}
                className="btn-primary max-sm:flex-1 max-sm:px-3"
              >
                {t("home.hero.exploreCta")}
              </a>
              <a
                href={zaloUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-outline max-sm:flex-1 max-sm:px-3"
              >
                {t("home.hero.zaloCta")}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="page-container">
        <form
          onSubmit={submit}
          aria-label={t("home.hero.searchAria")}
          className="mt-10 flex flex-col gap-4 border-line lg:mt-8 lg:flex-row lg:items-center lg:gap-6 lg:border-y lg:py-6"
        >
          <SearchSelect
            label={t("home.hero.destination")}
            name="vung"
            value={region}
            onChange={setRegion}
            anyLabel={t("home.hero.allRegions")}
            options={regionOptions}
          />
          <SearchSelect
            label={t("home.hero.theme")}
            name="theme"
            value={theme}
            onChange={setTheme}
            anyLabel={t("home.hero.allThemes")}
            options={themeOptions}
          />
          <SearchSelect
            label={t("home.hero.duration")}
            name="duration"
            value={duration}
            onChange={setDuration}
            anyLabel={t("home.hero.allDurations")}
            options={durationOptions}
          />
          <button type="submit" className="btn-outline mt-2 lg:mt-0 lg:min-w-52">
            <MagnifyingGlass size={18} aria-hidden="true" />
            {t("home.hero.searchAria")}
          </button>
        </form>
      </div>
    </section>
  )
}
