import { useEffect, useRef, useState } from "react"
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react"
import MediaImage from "@/lib/MediaImage"
import type { TourGalleryImage } from "@/data/toursRepository"
import { useT } from "@/i18n"

export default function TourGallery({
  images,
  destinations,
}: {
  images: TourGalleryImage[]
  destinations: string[]
}) {
  const t = useT()
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const count = images.length
  const current = images[active] ?? images[0]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const step = (delta: number) => setActive((index) => (index + delta + count) % count)
  const launch = (index: number, opener: HTMLElement) => {
    openerRef.current = opener
    setActive(index)
    setOpen(true)
  }
  const finishClose = () => {
    setOpen(false)
    requestAnimationFrame(() => openerRef.current?.focus())
  }

  const openButton = (image: TourGalleryImage, index: number, className: string) => (
    <button
      key={image.path ?? `${image.slug}-${index}`}
      type="button"
      onClick={(event) => launch(index, event.currentTarget)}
      aria-label={t("tour.gallery.openImage", { index: index + 1, alt: image.alt })}
      className={`group relative block min-w-0 overflow-hidden bg-mist focus-visible:z-10 ${className}`}
    >
      <MediaImage
        src={image.src}
        slug={image.slug}
        alt={image.alt}
        loading={index === 0 ? "eager" : "lazy"}
        fetchPriority={index === 0 ? "high" : undefined}
        className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
      />
    </button>
  )

  if (!current) return null
  const otherImages = images.map((image, index) => ({ image, index })).filter(({ index }) => index !== active)

  return (
    <div>
      <div className={`grid grid-cols-3 gap-2 md:gap-3 ${count > 1 ? "md:h-[480px] md:grid-cols-[minmax(0,1.6fr)_minmax(0,0.5fr)_minmax(0,0.5fr)] md:grid-rows-2" : ""}`}>
        <div className={`relative col-span-3 aspect-[3/2] min-h-0 overflow-hidden rounded-photo ${count > 1 ? "md:col-span-1 md:row-span-2 md:aspect-auto" : "md:aspect-[21/9]"}`}>
          {openButton(current, active, "size-full")}
          {count > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label={t("tour.gallery.previous")} className="absolute left-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-button bg-paper text-ink hover:bg-leaf">
                <CaretLeft size={20} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label={t("tour.gallery.next")} className="absolute right-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-button bg-paper text-ink hover:bg-leaf">
                <CaretRight size={20} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
        {otherImages.slice(0, 3).map(({ image, index }, tileIndex) => {
          const placement = tileIndex === 0
            ? `md:col-start-2 md:col-span-2 md:row-start-1 ${count === 2 ? "md:row-span-2" : ""}`
            : tileIndex === 1
              ? `md:col-start-2 md:row-start-2 ${count === 3 ? "md:col-span-2" : ""}`
              : "md:col-start-3 md:row-start-2"
          return openButton(image, index, `aspect-[4/3] rounded-photo md:aspect-auto ${placement}`)
        })}
      </div>
      {destinations.length > 0 && (
        <p className="t-small mt-3 md:hidden">
          {destinations.join(" · ")}
        </p>
      )}
      <dialog
        ref={dialogRef}
        aria-label={t("tour.gallery.aria")}
        onClose={() => {
          setOpen(false)
          requestAnimationFrame(() => openerRef.current?.focus())
        }}
        onCancel={(event) => {
          event.preventDefault()
          setOpen(false)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) finishClose()
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1)
          if (event.key === "ArrowRight") step(1)
        }}
        className="m-auto h-dvh max-h-none w-screen max-w-none border-0 bg-night/95 p-0 text-paper backdrop:bg-night/95"
      >
        <div className="relative flex h-full flex-col items-center justify-center gap-4 p-4 md:p-10">
          <button type="button" onClick={finishClose} aria-label={t("tour.gallery.close")} className="absolute right-4 top-4 flex size-12 items-center justify-center rounded-button bg-paper text-ink">
            <X size={22} aria-hidden="true" />
          </button>
          <MediaImage src={current.src} slug={current.slug} alt={current.alt} className="max-h-[76dvh] max-w-full rounded-photo object-contain" />
          <p className="m-0 max-w-3xl text-center text-sm leading-6" aria-live="polite">
            {active + 1} / {count} · {current.alt}
          </p>
          {count > 1 && (
            <div className="flex gap-3">
              <button type="button" onClick={() => step(-1)} aria-label={t("tour.gallery.previous")} className="flex size-12 items-center justify-center rounded-button bg-paper text-ink"><CaretLeft size={20} aria-hidden="true" /></button>
              <button type="button" onClick={() => step(1)} aria-label={t("tour.gallery.next")} className="flex size-12 items-center justify-center rounded-button bg-paper text-ink"><CaretRight size={20} aria-hidden="true" /></button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  )
}
