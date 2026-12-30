import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import type { CSSProperties, TouchEvent } from "react"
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
  /** A designed banner with words on it: shown whole, never cropped, with nothing laid over it. */
  banner?: { alt: MessageKey; phoneTop: string; phoneBottom: string }
}

const photos: Photo[] = [
  { src: church, slug: "home-banner-church", label: "home.hero.photo.church", position: "object-[50%_32%]", credit: imageCredits.konTumChurch },
  {
    src: mediaUrl("home/tay-nguyen-dai-ngan.webp") ?? "",
    slug: "home-banner-tay-nguyen",
    label: "home.hero.photo.tayNguyen",
    position: "",
    banner: {
      alt: "home.hero.photo.tayNguyenAlt",
      phoneTop: mediaUrl("home/tay-nguyen-dai-ngan-phone-top.webp") ?? "",
      phoneBottom: mediaUrl("home/tay-nguyen-dai-ngan-phone-bottom.webp") ?? "",
    },
  },
  { src: buonDon, slug: "home-banner-buon-don", label: "home.hero.photo.buonDon", position: "object-[66%_72%] sm:object-[50%_72%]", credit: imageCredits.buonDon },
  { src: coffee, slug: "home-banner-coffee", label: "home.hero.photo.coffee", position: "object-[50%_50%]", credit: imageCredits.coffee },
  { src: mediaUrl("home/kon-pring-village.webp") ?? "", slug: "home-banner-kon-pring", label: "home.hero.photo.konPring", position: "object-[50%_55%]" },
]

const SECONDS_PER_PHOTO = 5
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Where a photo waits: on screen, one step to the right, or one step to the left. */
const place = (offset: number, count: number) => (offset === 0 ? 0 : offset === count - 1 ? -100 : 100)

const portraitQuery = "(orientation: portrait)"
const watchPortrait = (notify: () => void) => {
  const query = window.matchMedia(portraitQuery)
  query.addEventListener("change", notify)
  return () => query.removeEventListener("change", notify)
}

/** As wide as the space allows while the title and the green band both stay whole. */
const phoneBannerWidth = { "--banner": "min(100cqw, calc(100cqh / 0.845))" } as CSSProperties

/**
 * A banner with words on it. Wide screens get the original picture. Upright screens get the same parts stacked:
 * the title over the photo (only the foot of the photo may be cropped), then the green band.
 * The strip left free at the bottom holds the caption and the slide buttons.
 */
function BannerSlide({ photo, banner }: { photo: Photo; banner: NonNullable<Photo["banner"]> }) {
  const t = useT()
  const portrait = useSyncExternalStore(watchPortrait, () => window.matchMedia(portraitQuery).matches)
  return (
    <div className="absolute inset-0 bg-[#005c01]">
      <div className="absolute inset-x-0 top-0 bottom-[148px] flex justify-center overflow-hidden [container-type:size] md:bottom-20">
        <img src={photo.src} alt="" aria-hidden="true" decoding="async" className="absolute inset-0 size-full scale-110 object-fill blur-2xl" />
        {portrait ? (
          <div style={phoneBannerWidth} className="relative flex h-full w-[var(--banner)] flex-col bg-[#005c01]">
            <MediaImage
              src={banner.phoneTop}
              slug={`${photo.slug}-phone-top`}
              alt={t(banner.alt)}
              width={1080}
              height={1294}
              loading="eager"
              fetchPriority="low"
              className="max-h-[calc(var(--banner)*1.198)] min-h-0 w-full flex-1 object-cover object-top"
            />
            <MediaImage src={banner.phoneBottom} slug={`${photo.slug}-phone-bottom`} alt="" width={1080} height={250} loading="eager" fetchPriority="low" className="h-auto w-full shrink-0" />
          </div>
        ) : (
          <MediaImage
            src={photo.src}
            slug={photo.slug}
            alt={t(banner.alt)}
            width={1774}
            height={887}
            loading="eager"
            fetchPriority="low"
            className="relative size-full object-contain"
          />
        )}
      </div>
    </div>
  )
}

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
            {photo.banner ? (
              <BannerSlide photo={photo} banner={photo.banner} />
            ) : (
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
            )}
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
