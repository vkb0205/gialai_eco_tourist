import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import ErrorState from "@/admin/components/ErrorState"
import StatusPill, { type PillTone } from "@/admin/components/StatusPill"
import { useToast } from "@/admin/components/Toast"
import {
  blankTour,
  deleteTour,
  loadLookups,
  loadTour,
  mapSaveError,
  publicTourUrl,
  saveTour,
  type Destination,
  type Lookups,
  type TourForm,
} from "@/admin/data/tourEditor"
import type { TourStatus } from "@/admin/data/tours"
import { DeleteTourDialog, NewDestinationDialog } from "@/admin/screens/tourEditor/dialogs"
import {
  GeneralSection,
  HighlightsSection,
  ImagesSection,
  ItinerarySection,
  PoliciesSection,
  PricingSection,
  ServicesSection,
} from "@/admin/screens/tourEditor/sections"
import { EditorContext, buttonCls, focusRing } from "@/admin/screens/tourEditor/ui"
import type { Lang } from "@/admin/screens/tourEditor/ui"
import { countMissingEnglish, validateTour, type Errors } from "@/admin/screens/tourEditor/validate"

const STATUS_LABEL: Record<TourStatus, string> = { published: "Đã xuất bản", draft: "Nháp", archived: "Lưu trữ" }
const STATUS_TONE: Record<TourStatus, PillTone> = { published: "teal", draft: "amber", archived: "gray" }

const TABS = [
  { id: "sec-info", label: "Thông tin chung" },
  { id: "sec-price", label: "Giá" },
  { id: "sec-itinerary", label: "Lịch trình" },
  { id: "sec-images", label: "Hình ảnh" },
  { id: "sec-services", label: "Bao gồm / Không bao gồm" },
  { id: "sec-highlights", label: "Điểm nổi bật" },
  { id: "sec-policies", label: "Chính sách" },
]

type Props = {
  /** A tour id, or "new". */
  tourId: string
  onNavigate: (path: string, options?: { replace?: boolean; force?: boolean }) => void
  onDirtyChange: (dirty: boolean) => void
}

export default function TourEditorScreen({ tourId, onNavigate, onDirtyChange }: Props) {
  const toast = useToast()
  const isNew = tourId === "new"
  const [lookups, setLookups] = useState<Lookups | null>(null)
  const [form, setForm] = useState<TourForm>(blankTour)
  const [snapshot, setSnapshot] = useState(() => JSON.stringify(blankTour()))
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [lang, setLang] = useState<Lang>("vi")
  const [errors, setErrors] = useState<Errors>({})
  const [scrollTick, setScrollTick] = useState(0)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState(TABS[0].id)
  const [destinationRequest, setDestinationRequest] = useState<((id: string) => void) | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState("")

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError("")
    Promise.all([loadLookups(), isNew ? Promise.resolve(blankTour()) : loadTour(tourId)])
      .then(([loadedLookups, loadedForm]) => {
        if (!active) return
        setLookups(loadedLookups)
        setForm(loadedForm)
        setSnapshot(JSON.stringify(loadedForm))
      })
      .catch((caught: unknown) => {
        if (active) setLoadError(caught instanceof Error ? caught.message : "Không thể tải tour.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [tourId, isNew, reloadKey])

  const dirty = useMemo(() => !loading && JSON.stringify(form) !== snapshot, [form, snapshot, loading])
  useEffect(() => {
    onDirtyChange(dirty)
  }, [dirty, onDirtyChange])
  useEffect(() => () => onDirtyChange(false), [onDirtyChange])

  useEffect(() => {
    if (!dirty) return
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", handler)
    return () => window.removeEventListener("beforeunload", handler)
  }, [dirty])

  // Bring the first invalid field into view after a failed validation.
  useEffect(() => {
    if (scrollTick === 0) return
    const target = document.querySelector<HTMLElement>('[data-invalid="true"]')
    target?.scrollIntoView({ block: "center", behavior: "smooth" })
    target?.querySelector<HTMLElement>("input, select, textarea")?.focus({ preventScroll: true })
  }, [scrollTick])

  // Highlight the tab of the section being read.
  useEffect(() => {
    if (loading) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActiveTab(entry.target.id)
      },
      { rootMargin: "-25% 0px -65% 0px" },
    )
    for (const tab of TABS) {
      const element = document.getElementById(tab.id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [loading])

  const save = useCallback(
    async (status: TourStatus) => {
      if (saving) return
      const found = validateTour(form)
      setErrors(found)
      if (Object.keys(found).length > 0) {
        toast.show("Vui lòng kiểm tra các trường được đánh dấu.", "error")
        setScrollTick((tick) => tick + 1)
        return
      }
      setSaving(true)
      try {
        const id = await saveTour(form, status)
        toast.show("Đã lưu")
        if (!form.id) {
          setSnapshot(JSON.stringify(form))
          onNavigate(`/admin/tours/${id}`, { replace: true, force: true })
        } else {
          const fresh = await loadTour(id)
          setForm(fresh)
          setSnapshot(JSON.stringify(fresh))
        }
      } catch (caught) {
        const mapped = mapSaveError(caught)
        if (mapped.field) {
          setErrors({ [mapped.field]: mapped.message })
          setScrollTick((tick) => tick + 1)
        }
        toast.show(mapped.message, "error")
      } finally {
        setSaving(false)
      }
    },
    [form, saving, toast, onNavigate],
  )

  // Ctrl/Cmd+S saves (as draft unless the tour is already published).
  const saveRef = useRef(save)
  saveRef.current = save
  const statusRef = useRef<TourStatus>("draft")
  statusRef.current = form.status === "published" ? "published" : "draft"
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault()
        void saveRef.current(statusRef.current)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  async function confirmDelete() {
    if (!form.id) return
    setDeleteBusy(true)
    setDeleteError("")
    try {
      await deleteTour(form.id)
      toast.show("Đã xoá tour")
      onNavigate("/admin/tours", { force: true })
    } catch (caught) {
      setDeleteError(mapSaveError(caught).message)
      setDeleteBusy(false)
    }
  }

  const context = useMemo(
    () => ({
      lang,
      destinations: lookups?.destinations ?? [],
      requestDestination: (onCreated: (id: string) => void) => setDestinationRequest(() => onCreated),
    }),
    [lang, lookups],
  )

  function handleDestinationCreated(destination: Destination) {
    setLookups((current) =>
      current
        ? { ...current, destinations: [...current.destinations, destination].sort((a, b) => a.name.localeCompare(b.name, "vi")) }
        : current,
    )
    destinationRequest?.(destination.id)
    setDestinationRequest(null)
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl">
        <ErrorState message={loadError} onRetry={() => setReloadKey((key) => key + 1)} />
        <p className="mt-4 text-center">
          <button type="button" className={buttonCls} onClick={() => onNavigate("/admin/tours")}>Về danh sách tour</button>
        </p>
      </div>
    )
  }
  if (loading || !lookups) {
    return (
      <div className="mx-auto max-w-[960px]" aria-busy="true" role="status" aria-label="Đang tải">
        <div className="h-8 w-1/2 animate-pulse bg-[#e3eee6]" />
        <div className="mt-6 h-96 animate-pulse bg-[#eef3ef]" />
      </div>
    )
  }

  const missingEnglish = countMissingEnglish(form)
  const sectionProps = { form, setForm, errors, lookups }
  const published = form.status === "published"
  const primary = `min-h-10 rounded-[2px] px-4 text-sm font-bold text-white transition disabled:opacity-60 ${focusRing}`
  const canDelete = !isNew && form.status !== "published"

  return (
    <EditorContext.Provider value={context}>
      <div className="mx-auto max-w-[960px]">
        <div className="sticky top-0 z-30 -mx-5 -mt-5 border-b border-[#d3e5d7] bg-white/95 px-5 backdrop-blur sm:-mx-8 sm:-mt-8 sm:px-8 lg:-mx-10 lg:-mt-10 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <a
                href="/admin/tours"
                onClick={(event) => {
                  event.preventDefault()
                  onNavigate("/admin/tours")
                }}
                className={`shrink-0 text-sm font-semibold text-[#566259] hover:text-[#15602b] ${focusRing}`}
              >
                ← Tour
              </a>
              <span aria-hidden="true" className="text-[#c9d8cc]">/</span>
              <h1 className="truncate font-display text-base sm:text-lg">{form.title.vi.trim() || (isNew ? "Tour mới" : "Chưa có tiêu đề")}</h1>
              <StatusPill label={STATUS_LABEL[form.status]} tone={STATUS_TONE[form.status]} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-semibold ${dirty ? "text-[#7a4b00]" : "text-[#7a857d]"}`} role="status">
                {dirty ? "● Có thay đổi chưa lưu" : isNew ? "" : "Đã lưu"}
              </span>
              <div role="group" aria-label="Ngôn ngữ nội dung" className="flex overflow-hidden rounded-[2px] border border-[#c9d8cc]">
                {(["vi", "en"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={lang === code}
                    onClick={() => setLang(code)}
                    className={`min-h-10 px-3 text-sm font-bold ${focusRing} ${lang === code ? "bg-[#1f7a3a] text-white" : "bg-white text-[#566259] hover:bg-[#f0f7f2]"}`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
              {published ? (
                <a href={publicTourUrl(form.slug)} target="_blank" rel="noreferrer" className={`inline-flex items-center ${buttonCls} border-transparent text-[#1f7a3a]`}>
                  Xem trên website ↗
                </a>
              ) : null}
              {published ? (
                <button type="button" disabled={saving} onClick={() => void save("published")} className={`${primary} bg-[#1f7a3a] hover:bg-[#15602b]`}>
                  {saving ? "Đang lưu…" : "Lưu"}
                </button>
              ) : (
                <>
                  <button type="button" disabled={saving} onClick={() => void save("draft")} className={buttonCls}>
                    {saving ? "Đang lưu…" : "Lưu nháp"}
                  </button>
                  <button type="button" disabled={saving} onClick={() => void save("published")} className={`${primary} bg-[#1f7a3a] hover:bg-[#15602b]`}>
                    Xuất bản
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <nav aria-label="Các mục của tour" className="-mb-px flex gap-1 overflow-x-auto">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={activeTab === tab.id ? "true" : undefined}
                  onClick={() => {
                    setActiveTab(tab.id)
                    document.getElementById(tab.id)?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }}
                  className={`min-h-11 shrink-0 border-b-2 px-3 text-sm font-semibold ${focusRing} ${activeTab === tab.id ? "border-[#1f7a3a] text-[#15602b]" : "border-transparent text-[#566259] hover:text-[#183024]"}`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
            <span className={`hidden shrink-0 text-xs font-semibold sm:block ${missingEnglish > 0 ? "text-[#7a4b00]" : "text-[#15602b]"}`}>
              {missingEnglish > 0 ? `Còn ${missingEnglish} trường chưa có tiếng Anh` : "Đã đủ tiếng Anh"}
            </span>
          </div>
        </div>

        <p className="mt-4 text-xs font-semibold text-[#566259] sm:hidden">
          {missingEnglish > 0 ? `Còn ${missingEnglish} trường chưa có tiếng Anh` : "Đã đủ tiếng Anh"}
        </p>
        {lang === "en" ? (
          <p className="mt-4 border-l-2 border-[#1d4ed8] bg-[#e3ecfb] px-3 py-2 text-sm text-[#1d4ed8]">
            Đang chỉnh nội dung tiếng Anh. Trường để trống sẽ hiển thị tiếng Việt trên website.
          </p>
        ) : null}

        <div className="mt-6 grid gap-6 pb-16">
          <GeneralSection {...sectionProps} />
          <PricingSection {...sectionProps} />
          <ItinerarySection {...sectionProps} />
          <ImagesSection {...sectionProps} />
          <ServicesSection {...sectionProps} />
          <HighlightsSection {...sectionProps} />
          <PoliciesSection {...sectionProps} />

          <section className="border border-[#f1c9c2] bg-white p-5 sm:p-6" aria-labelledby="danger-title">
            <h2 id="danger-title" className="font-display text-xl text-[#b42318]">Vùng nguy hiểm</h2>
            <p className="mt-2 text-sm text-[#5b675f]">
              {isNew
                ? "Tour chưa được lưu nên chưa có gì để xoá."
                : published
                  ? "Tour đang xuất bản. Hãy chuyển về nháp hoặc lưu trữ trong danh sách tour trước khi xoá."
                  : "Xoá vĩnh viễn tour này cùng toàn bộ dữ liệu gắn kèm. Không thể hoàn tác."}
            </p>
            <button
              type="button"
              disabled={!canDelete}
              onClick={() => { setDeleteError(""); setDeleting(true) }}
              className={`mt-4 min-h-10 rounded-[2px] border border-[#b42318] px-4 text-sm font-bold text-[#b42318] hover:bg-[#fde4e1] disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`}
            >
              Xoá tour
            </button>
          </section>
        </div>
      </div>

      {destinationRequest ? (
        <NewDestinationDialog onClose={() => setDestinationRequest(null)} onCreated={handleDestinationCreated} />
      ) : null}
      {deleting ? (
        <DeleteTourDialog slug={form.slug} busy={deleteBusy} error={deleteError} onClose={() => setDeleting(false)} onConfirm={() => void confirmDelete()} />
      ) : null}
    </EditorContext.Provider>
  )
}
