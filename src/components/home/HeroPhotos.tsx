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
  { src: buonDon, slug: "home-banner-buon-don", label: "home.hero.photo.buonDon", position: "object-[66%_72%] sm:object-[50%_72%]", credit: imageCredits.buonDon },
  { src: coffee, slug: "home-banner-coffee", label: "home.hero.photo.coffee", position: "object-[50%_50%]", credit: imageCredits.coffee },
  { src: mediaUrl("home/kon-pring-village.webp") ?? "", slug: "home-banner-kon-pring", label: "home.hero.photo.konPring", position: "object-[50%_55%]" },
]

const SECONDS_PER_PHOTO = 5
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Where a photo waits: on screen, one step to the right, or one step to the left. */
const place = (offset: number, count: number) => (offset === 0 ? 0 : offset === count - 1 ? -100 : 100)

/** The first screen of the home page: photos slide sideways by themselves, and people can swipe, pick or pause. */
export default function HeroPhotos() {
  const t = useT()
  const [{ active, previous }, setShown] = useState({ active: 0, previous: 0 })
  const [playing, setPlaying] = useState(() => !reducedMotion())
  // The first photo loads alone; the others follow once the page has settled.
  const [showAll, setShowAll] = useState(false)
  // How far a finger has pulled the photos, in pixels.
  const [drag, setDrag] = useState<number | null>(null)
  const touch = useRef<{ x: number; y: number; sideways: boolean } | null>(null)

  useEffect(() => {
    const start = () => setShowAll(true)
    if (document.readyState === "complete") {
      const timer = window.setTimeout(start, 600)
      return () => window.clearTimeout(timer)
    }
    window.addEventListener("load", start, { once: true })
    return () => window.removeEventListener("load", start)
  }, [])

  const dragging = drag !== null
  // Restarts after every change, so a photo someone picked stays its full time.
  useEffect(() => {
    if (!playing || !showAll || dragging) return
    const next = () => {
      if (!document.hidden) setShown({ active: (active + 1) % photos.length, previous: active })
    }
    const timer = window.setTimeout(next, SECONDS_PER_PHOTO * 1000)
    document.addEventListener("visibilitychange", next)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", next)
    }
  }, [active, playing, showAll, dragging])

  const go = (index: number) => {
    const next = (index + photos.length) % photos.length
    setShowAll(true)
    if (next !== active) setShown({ active: next, previous: active })
  }
  const moveTouch = (event: TouchEvent) => {
    const from = touch.current
    if (!from || event.touches.length > 1) return
    const dx = event.touches[0].clientX - from.x
    const dy = event.touches[0].clientY - from.y
    if (!from.sideways && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.5) from.sideways = true
    if (from.sideways && !reducedMotion()) setDrag(dx)
  }
  const endTouch = (event: TouchEvent) => {
    const from = touch.current
    touch.current = null
    setDrag(null)
    if (!from?.sideways || event.type === "touchcancel") return
    const dx = event.changedTouches[0].clientX - from.x
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1))
  }

  const current = photos[active]
  return (
    <div
      role="group"
      aria-label={t("home.hero.photosAria")}
      className="relative h-[max(280px,calc(100svh-var(--bar)))] w-full touch-pan-y overflow-hidden bg-mist"
      onTouchStart={(event) => {
        touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY, sideways: false }
      }}
      onTouchMove={moveTouch}
      onTouchEnd={endTouch}
      onTouchCancel={endTouch}
    >
      {photos.map((photo, index) => {
        if (index !== 0 && !showAll) return null
        const offset = (index - active + photos.length) % photos.length
        const moving = index === active || (!dragging && index === previous)
        const beside = dragging && (offset === 1 || offset === photos.length - 1)
        return (
          <div
            key={photo.slug}
            aria-hidden={index !== active}
            style={{ transform: `translateX(calc(${place(offset, photos.length)}% + ${drag ?? 0}px))` }}
            className={`absolute inset-0 ${moving || beside ? "" : "invisible"} ${moving && !dragging ? "transition-transform duration-700 ease-[cubic-bezier(0.22,0.7,0.2,1)] motion-reduce:transition-none" : ""}`}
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
        )
      })}

      {/* On phones this sits above the fixed contact bar. */}
      <div className="absolute inset-x-4 bottom-[88px] flex items-end justify-between gap-3 md:inset-x-8 md:bottom-6">
        <p className="m-0 min-w-0 rounded-button bg-paper/92 px-3 py-2 text-[14px] leading-5 text-ink">
          {t(current.label)}
          {current.credit && (
            <a href={current.credit.href} target="_blank" rel="noreferrer noopener" className="ml-2 hidden text-[12px] text-body hover:underline sm:inline">
              {current.credit.label}
            </a>
          )}
        </p>
        <div className="flex shrink-0 items-center rounded-button bg-paper/92 px-1">
          {photos.map((photo, index) => (
            <button
              key={photo.slug}
              type="button"
              onClick={() => go(index)}
              aria-label={t("home.hero.showPhoto", { index: index + 1, label: t(photo.label) })}
              aria-current={index === active}
              className="group flex h-11 w-7 items-center justify-center rounded-button md:w-9"
            >
              <span className={`border-b-2 text-[15px] font-semibold leading-6 tabular-nums ${index === active ? "border-forest text-forest" : "border-transparent text-body group-hover:text-ink"}`}>{index + 1}</span>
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
