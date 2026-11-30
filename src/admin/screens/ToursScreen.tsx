import { useEffect, useMemo, useRef, useState } from "react"
import ConfirmDialog from "@/admin/components/ConfirmDialog"
import ErrorState from "@/admin/components/ErrorState"
import StatusPill, { type PillTone } from "@/admin/components/StatusPill"
import { useToast } from "@/admin/components/Toast"
import { fetchTourList, setTourStatus, type RegionOption, type TourListItem, type TourStatus } from "@/admin/data/tours"
import { formatDate, formatDuration, formatVnd } from "@/admin/format"

const STATUS_LABEL: Record<TourStatus, string> = { published: "Đã xuất bản", draft: "Nháp", archived: "Lưu trữ" }
const STATUS_TONE: Record<TourStatus, PillTone> = { published: "teal", draft: "amber", archived: "gray" }
const CATEGORY_LABEL: Record<string, string> = { domestic: "Trong nước", international: "Quốc tế" }
const PAGE_SIZE = 20
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f7a3a]"

function publicUrl(slug: string) {
  return `${import.meta.env.BASE_URL}#/tour?slug=${encodeURIComponent(slug)}`
}

function priceText(tour: TourListItem) {
  if (tour.priceMode === "amount" && tour.amountVnd !== null) return formatVnd(tour.amountVnd)
  if (tour.priceMode === "contact") return "Liên hệ"
  return "—"
}

function Thumb({ tour, className }: { tour: TourListItem; className: string }) {
  return tour.coverUrl ? (
    <img src={tour.coverUrl} alt="" loading="lazy" className={`${className} object-cover`} />
  ) : (
    <div aria-hidden="true" className={`${className} bg-[#d4e6d9]`} />
  )
}

function EditLink({ tour, onNavigate }: { tour: TourListItem; onNavigate: (path: string) => void }) {
  const href = `/admin/tours/${tour.id}`
  return (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault()
        onNavigate(href)
      }}
      className={`hover:text-[#15602b] hover:underline ${focusRing}`}
    >
      {tour.title}
    </a>
  )
}

type MenuProps = {
  tour: TourListItem
  onChange: (tour: TourListItem, status: TourStatus) => void
  onArchive: (tour: TourListItem) => void
}

function RowMenu({ tour, onChange, onArchive }: MenuProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const item = `block w-full px-3 py-2.5 text-left text-sm hover:bg-[#f0f7f2] focus-visible:bg-[#f0f7f2] focus-visible:outline-none`
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Thao tác với ${tour.title}`}
        onClick={() => setOpen((value) => !value)}
        className={`size-10 rounded-[2px] text-lg font-bold text-[#566259] hover:bg-[#eef3ef] ${focusRing}`}
      >
        ⋯
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-48 border border-[#d3e5d7] bg-white py-1 shadow-card">
          {tour.status !== "published" ? (
            <button role="menuitem" type="button" className={item} onClick={() => { setOpen(false); onChange(tour, "published") }}>
              Xuất bản
            </button>
          ) : null}
          {tour.status !== "draft" ? (
            <button role="menuitem" type="button" className={item} onClick={() => { setOpen(false); onChange(tour, "draft") }}>
              Chuyển về nháp
            </button>
          ) : null}
          {tour.status !== "archived" ? (
            <button role="menuitem" type="button" className={`${item} text-[#b42318]`} onClick={() => { setOpen(false); onArchive(tour) }}>
              Lưu trữ
            </button>
          ) : null}
          {tour.status === "published" ? (
            <a role="menuitem" className={item} href={publicUrl(tour.slug)} target="_blank" rel="noreferrer">
              Xem trên website
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default function ToursScreen({ onNavigate }: { onNavigate: (path: string) => void }) {
  const toast = useToast()
  const [tours, setTours] = useState<TourListItem[]>([])
  const [regions, setRegions] = useState<RegionOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<TourStatus | "all">("all")
  const [region, setRegion] = useState("")
  const [category, setCategory] = useState("")
  const [sort, setSort] = useState<"order" | "updated">("order")
  const [page, setPage] = useState(0)
  const [archiving, setArchiving] = useState<TourListItem | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")
    fetchTourList()
      .then((result) => {
        if (!active) return
        setTours(result.tours)
        setRegions(result.regions)
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Không thể tải danh sách tour.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const counts = useMemo(() => {
    const result = { all: tours.length, published: 0, draft: 0, archived: 0 }
    for (const tour of tours) result[tour.status] += 1
    return result
  }, [tours])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    const list = tours.filter(
      (tour) =>
        (status === "all" || tour.status === status) &&
        (!region || tour.regionSlug === region) &&
        (!category || tour.categoryCode === category) &&
        (!term || tour.title.toLowerCase().includes(term) || tour.slug.toLowerCase().includes(term)),
    )
    list.sort((a, b) =>
      sort === "updated"
        ? b.updatedAt.localeCompare(a.updatedAt)
        : a.sortOrder - b.sortOrder || a.title.localeCompare(b.title, "vi"),
    )
    return list
  }, [tours, search, status, region, category, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount - 1)
  const visible = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)

  async function changeStatus(tour: TourListItem, next: TourStatus) {
    const previous = tour
    const optimisticPublishedAt = next === "published" ? (tour.publishedAt ?? new Date().toISOString()) : tour.publishedAt
    const replace = (patch: Partial<TourListItem>) =>
      setTours((current) => current.map((row) => (row.id === tour.id ? { ...row, ...patch } : row)))
    replace({ status: next, publishedAt: optimisticPublishedAt })
    try {
      const saved = await setTourStatus(tour.id, next, tour.publishedAt)
      replace({ status: saved.status, publishedAt: saved.publishedAt, updatedAt: saved.updatedAt })
      toast.show(`Đã chuyển sang "${STATUS_LABEL[next]}"`)
    } catch (caught) {
      replace({ status: previous.status, publishedAt: previous.publishedAt })
      toast.show(caught instanceof Error ? caught.message : "Không thể cập nhật trạng thái tour.", "error")
    }
  }

  const tabs: { key: TourStatus | "all"; label: string; count: number }[] = [
    { key: "all", label: "Tất cả", count: counts.all },
    { key: "published", label: "Đã xuất bản", count: counts.published },
    { key: "draft", label: "Nháp", count: counts.draft },
    { key: "archived", label: "Lưu trữ", count: counts.archived },
  ]
  const select = `min-h-11 rounded-[2px] border border-[#c9d8cc] bg-white px-3 text-sm ${focusRing}`

  return (
    <div className="mx-auto max-w-[1280px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl">Tour</h1>
          <p className="mt-2 text-sm text-[#5b675f]">
            {loading ? "Đang tải…" : `${counts.all} tour, ${counts.published} đang hiển thị trên website`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("/admin/tours/new")}
          className={`min-h-11 shrink-0 rounded-[2px] bg-[#1f7a3a] px-5 text-sm font-bold text-white hover:bg-[#15602b] ${focusRing}`}
        >
          + Tạo tour
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5 border-b border-[#d3e5d7] pb-3" role="group" aria-label="Lọc theo trạng thái">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={status === tab.key}
            onClick={() => { setStatus(tab.key); setPage(0) }}
            className={`min-h-9 rounded-full px-3.5 text-sm font-semibold ${focusRing} ${status === tab.key ? "bg-[#dcefe1] text-[#15602b]" : "text-[#566259] hover:bg-[#f0f7f2]"}`}
          >
            {tab.label}
            <span className="ml-1.5 text-xs text-[#7a857d]">{tab.count}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
        <input
          type="search"
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(0) }}
          placeholder="Tìm theo tên tour hoặc slug"
          aria-label="Tìm tour"
          className={`${select} sm:col-span-2 lg:w-80`}
        />
        <select aria-label="Khu vực" value={region} onChange={(event) => { setRegion(event.target.value); setPage(0) }} className={select}>
          <option value="">Khu vực: Tất cả</option>
          {regions.map((item) => (
            <option key={item.slug} value={item.slug}>{item.name}</option>
          ))}
        </select>
        <select aria-label="Loại tour" value={category} onChange={(event) => { setCategory(event.target.value); setPage(0) }} className={select}>
          <option value="">Loại tour: Tất cả</option>
          <option value="domestic">Trong nước</option>
          <option value="international">Quốc tế</option>
        </select>
        <select aria-label="Sắp xếp" value={sort} onChange={(event) => setSort(event.target.value as "order" | "updated")} className={`${select} lg:ml-auto`}>
          <option value="order">Sắp xếp: Thứ tự hiển thị</option>
          <option value="updated">Sắp xếp: Cập nhật gần nhất</option>
        </select>
      </div>

      <div className="mt-4">
        {error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : loading ? (
          <ul aria-busy="true" aria-label="Đang tải" className="grid gap-px border border-[#d3e5d7] bg-[#e3eee6]">
            {Array.from({ length: 6 }, (_, index) => (
              <li key={index} className="flex items-center gap-4 bg-white p-4">
                <div className="h-12 w-16 animate-pulse bg-[#e3eee6]" />
                <div className="grid flex-1 gap-2">
                  <div className="h-4 w-2/3 animate-pulse bg-[#e3eee6]" />
                  <div className="h-3 w-1/3 animate-pulse bg-[#eef3ef]" />
                </div>
              </li>
            ))}
          </ul>
        ) : filtered.length === 0 ? (
          <p className="border border-[#d3e5d7] bg-white p-10 text-center text-sm text-[#5b675f]">
            {tours.length === 0 ? "Chưa có tour nào" : "Không tìm thấy tour phù hợp"}
          </p>
        ) : (
          <div className="border border-[#d3e5d7] bg-white">
            <div className="hidden grid-cols-[72px_minmax(0,1fr)_120px_90px_130px_130px_100px_48px] gap-4 bg-[#f0f7f2] px-4 py-3 text-xs font-semibold text-[#5b675f] md:grid">
              <span />
              <span>Tên tour</span>
              <span>Khu vực</span>
              <span>Thời lượng</span>
              <span>Giá thẻ</span>
              <span>Trạng thái</span>
              <span>Cập nhật</span>
              <span />
            </div>
            <ul>
              {visible.map((tour) => (
                <li key={tour.id} className="border-t border-[#eef3ef]">
                  <div className="hidden grid-cols-[72px_minmax(0,1fr)_120px_90px_130px_130px_100px_48px] items-center gap-4 px-4 py-3 text-sm md:grid">
                    <Thumb tour={tour} className="h-11 w-[72px]" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold"><EditLink tour={tour} onNavigate={onNavigate} /></p>
                      <p className="truncate text-xs text-[#5b675f]">{tour.slug} · {CATEGORY_LABEL[tour.categoryCode] ?? tour.categoryCode}</p>
                    </div>
                    <span>{tour.regionName}</span>
                    <span>{formatDuration(tour.durationDays, tour.durationNights)}</span>
                    <span className="font-semibold">{priceText(tour)}</span>
                    <span><StatusPill label={STATUS_LABEL[tour.status]} tone={STATUS_TONE[tour.status]} /></span>
                    <span className="text-[#566259]">{formatDate(tour.updatedAt)}</span>
                    <RowMenu tour={tour} onChange={(row, next) => void changeStatus(row, next)} onArchive={setArchiving} />
                  </div>
                  <div className="flex gap-3 p-3 md:hidden">
                    <Thumb tour={tour} className="size-24 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-1">
                        <p className="font-semibold leading-snug"><EditLink tour={tour} onNavigate={onNavigate} /></p>
                        <RowMenu tour={tour} onChange={(row, next) => void changeStatus(row, next)} onArchive={setArchiving} />
                      </div>
                      <p className="mt-0.5 text-sm text-[#5b675f]">
                        {tour.regionName} · {formatDuration(tour.durationDays, tour.durationNights)}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">{priceText(tour)}</span>
                        <StatusPill label={STATUS_LABEL[tour.status]} tone={STATUS_TONE[tour.status]} />
                      </div>
                      <p className="mt-1 text-xs text-[#5b675f]">Cập nhật {formatDate(tour.updatedAt)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e3eee6] p-3 text-sm text-[#5b675f]">
              <span>
                Hiển thị {currentPage * PAGE_SIZE + 1}–{currentPage * PAGE_SIZE + visible.length} trong {filtered.length} tour
              </span>
              {pageCount > 1 ? (
                <div className="flex items-center gap-2">
                  <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} className={`min-h-10 rounded-[2px] border border-[#c9d8cc] px-3 font-semibold text-[#183024] disabled:opacity-40 ${focusRing}`}>
                    Trước
                  </button>
                  <span>Trang {currentPage + 1} / {pageCount}</span>
                  <button type="button" disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)} className={`min-h-10 rounded-[2px] border border-[#c9d8cc] px-3 font-semibold text-[#183024] disabled:opacity-40 ${focusRing}`}>
                    Sau
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={archiving !== null}
        danger
        title="Lưu trữ tour này?"
        message={`Tour "${archiving?.title ?? ""}" sẽ không còn hiển thị trên website. Bạn có thể chuyển về nháp hoặc xuất bản lại sau.`}
        confirmLabel="Lưu trữ"
        onCancel={() => setArchiving(null)}
        onConfirm={() => {
          const target = archiving
          setArchiving(null)
          if (target) void changeStatus(target, "archived")
        }}
      />
    </div>
  )
}
