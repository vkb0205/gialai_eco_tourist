import { useEffect, useRef, useState } from "react"
import type { TouchEvent } from "react"
import { Pause, Play } from "@phosphor-icons/react"
import MediaImage from "@/lib/MediaImage"
import { mediaUrl } from "@/data/siteMedia"
import church from "@/imports/tours/kon-tum-church.webp"
import coffee from "@/imports/tours/coffee-buon-ma-thuot.webp"
import buonDon from "@/imports/tours/buon-don.webp"
import { imageCredits } from "@/data/tourImages"
import { useT } from "@/i18n"
import type { MessageKey } from "@/i18n"

type Photo = {
  src: string
  slug: string
  label: MessageKey
  /** Keeps the subject in view when the banner is very wide. */
  position: string
  credit?: { label: string; href: string }
}

const photos: Photo[] = [
  { src: church, slug: "home-banner-church", label: "home.hero.photo.church", position: "object-[50%_32%]", credit: imageCredits.konTumChurch },
  { src: buonDon, slug: "home-banner-buon-don", label: "home.hero.photo.buonDon", position: "object-[50%_72%]", credit: imageCredits.buonDon },
  { src: coffee, slug: "home-banner-coffee", label: "home.hero.photo.coffee", position: "object-[50%_50%]", credit: imageCredits.coffee },
  { src: mediaUrl("home/kon-pring-village.webp") ?? "", slug: "home-banner-kon-pring", label: "home.hero.photo.konPring", position: "object-[50%_55%]" },
]

const SECONDS_PER_PHOTO = 5
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** The bright home banner: photos change by themselves, and people can swipe, pick or pause. */
export default function HeroPhotos() {
  const t = useT()
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(() => !reducedMotion())
  // The first photo loads alone; the others follow once the page has settled.
  const [showAll, setShowAll] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const start = () => setShowAll(true)
    if (document.readyState === "complete") {
      const timer = window.setTimeout(start, 600)
      return () => window.clearTimeout(timer)
    }
    window.addEventListener("load", start, { once: true })
    return () => window.removeEventListener("load", start)
  }, [])

  // Restarts after every change, so a photo someone picked stays its full time.
  useEffect(() => {
    if (!playing || !showAll) return
    const timer = window.setTimeout(() => {
      if (!document.hidden) setActive((active + 1) % photos.length)
    }, SECONDS_PER_PHOTO * 1000)
    const resume = () => {
      if (!document.hidden) setActive((index) => (index + 1) % photos.length)
    }
    document.addEventListener("visibilitychange", resume)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", resume)
    }
  }, [active, playing, showAll])

  const go = (index: number) => {
    setShowAll(true)
    setActive((index + photos.length) % photos.length)
  }
  const endTouch = (event: TouchEvent) => {
    const from = touch.current
    touch.current = null
    if (!from) return
    const dx = event.changedTouches[0].clientX - from.x
    const dy = event.changedTouches[0].clientY - from.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(active + (dx < 0 ? 1 : -1))
  }

  const current = photos[active]
  return (
    <div role="group" aria-label={t("home.hero.photosAria")}>
      <div
        className="relative aspect-[5/4] w-full touch-pan-y overflow-hidden bg-mist sm:aspect-[2/1] lg:aspect-auto lg:h-[clamp(340px,calc(100dvh-288px-var(--bar)),620px)]"
        onTouchStart={(event) => {
          touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
        }}
        onTouchEnd={endTouch}
      >
        {photos.map((photo, index) =>
          index === 0 || showAll ? (
            <div
              key={photo.slug}
              aria-hidden={index !== active}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${index === active ? "opacity-100" : "opacity-0"}`}
            >
              <MediaImage
                src={photo.src}
                slug={photo.slug}
                alt={t(photo.label)}
                width={1600}
                height={1000}
                loading="eager"
                fetchPriority={index === 0 ? "high" : "low"}
                decoding="async"
                className={`size-full object-cover ${photo.position}`}
              />
            </div>
          ) : null,
        )}
      </div>

      <div className="page-container flex min-h-11 items-center justify-between gap-4 pt-1">
        <p className="t-small min-w-0 leading-5">
          {t(current.label)}
          {current.credit && (
            <a href={current.credit.href} target="_blank" rel="noreferrer noopener" className="ml-2 hidden text-[12px] hover:underline sm:inline">
              {current.credit.label}
            </a>
          )}
        </p>
        <div className="-mr-3 flex shrink-0 items-center">
          {photos.map((photo, index) => (
            <button
              key={photo.slug}
              type="button"
              onClick={() => go(index)}
              aria-label={t("home.hero.showPhoto", { index: index + 1, label: t(photo.label) })}
              aria-current={index === active}
              className="group flex h-11 w-7 items-center justify-center rounded-button"
            >
              <span className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${index === active ? "w-5 bg-forest" : "w-1.5 bg-ink/30 group-hover:bg-ink/60"}`} />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            aria-label={t(playing ? "home.hero.pausePhotos" : "home.hero.playPhotos")}
            className="flex size-11 items-center justify-center rounded-button text-ink hover:bg-leaf"
          >
            {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  )
}
