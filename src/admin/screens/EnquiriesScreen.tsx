import { useCallback, useEffect, useRef, useState } from "react"
import ErrorState from "@/admin/components/ErrorState"
import StatusPill, { type PillTone } from "@/admin/components/StatusPill"
import { useToast } from "@/admin/components/Toast"
import { useFocusTrap } from "@/admin/components/useFocusTrap"
import {
  ENQUIRY_PAGE_SIZE,
  ENQUIRY_STATUSES,
  fetchEnquiryCounts,
  listEnquiries,
  updateEnquiry,
  type Enquiry,
  type EnquiryCounts,
  type EnquiryStatus,
} from "@/admin/data/enquiries"
import { formatDetailValue, formatReceived, formatDateTime, humanizeKey } from "@/admin/format"

const STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: "Mới",
  in_progress: "Đang xử lý",
  contacted: "Đã liên hệ",
  closed: "Đã đóng",
  spam: "Spam",
}
const STATUS_TONE: Record<EnquiryStatus, PillTone> = {
  new: "blue",
  in_progress: "amber",
  contacted: "teal",
  closed: "gray",
  spam: "red",
}
const SERVICE_LABEL: Record<string, string> = {
  general: "Tư vấn chung",
  car: "Thuê xe",
  visa: "Visa",
  flight: "Vé máy bay",
}
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f7a3a]"

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 1023px)").matches)
  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)")
    const onChange = () => setMobile(query.matches)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])
  return mobile
}

function previewText(details: Enquiry["details"]): string {
  if (!details) return ""
  const preferred = ["message", "notes", "note", "content", "details"]
  for (const key of preferred) {
    const value = details[key]
    if (typeof value === "string" && value.trim()) return value
  }
  const first = Object.values(details).find((value) => typeof value === "string" && value.trim())
  return typeof first === "string" ? first : ""
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const toast = useToast()
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      toast.show("Đã sao chép")
    } catch {
      toast.show("Không thể sao chép. Vui lòng sao chép thủ công.", "error")
    }
  }
  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={label}
      className={`ml-2 rounded-[2px] border border-[#c9d8cc] px-2 py-0.5 text-xs font-semibold text-[#566259] hover:border-[#1f7a3a] hover:text-[#15602b] ${focusRing}`}
    >
      Sao chép
    </button>
  )
}

type DetailProps = {
  enquiry: Enquiry
  mobile: boolean
  onClose: () => void
  onSaved: (previous: EnquiryStatus, patch: Pick<Enquiry, "id" | "status" | "internal_notes" | "updated_at">) => void
}

function EnquiryDetail({ enquiry, mobile, onClose, onSaved }: DetailProps) {
  const toast = useToast()
  const ref = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status)
  const [notes, setNotes] = useState(enquiry.internal_notes ?? "")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  useFocusTrap(ref, mobile, onClose)

  const dirty = status !== enquiry.status || notes !== (enquiry.internal_notes ?? "")
  const details = Object.entries(enquiry.details ?? {})

  async function save() {
    setSaving(true)
    setError("")
    try {
      const patch = await updateEnquiry(enquiry.id, { status, internal_notes: notes })
      onSaved(enquiry.status, patch)
      toast.show("Đã lưu")
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Không thể lưu thay đổi. Vui lòng thử lại."
      setError(message)
      toast.show(message, "error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label={`Chi tiết yêu cầu của ${enquiry.contact_name}`}
      role={mobile ? "dialog" : undefined}
      aria-modal={mobile ? true : undefined}
      className="fixed inset-0 z-40 overflow-y-auto bg-white p-5 lg:static lg:z-auto lg:self-start lg:border lg:border-[#d3e5d7] lg:p-7"
    >
      <button
        type="button"
        onClick={onClose}
        className={`mb-4 min-h-10 rounded-[2px] border border-[#c9d8cc] px-3 text-sm font-semibold lg:hidden ${focusRing}`}
      >
        ← Quay lại danh sách
      </button>
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-2xl">{enquiry.contact_name}</h2>
        <StatusPill label={STATUS_LABEL[enquiry.status]} tone={STATUS_TONE[enquiry.status]} />
      </div>
      <p className="mt-2 text-sm text-[#5b675f]">
        <span className="mr-2 rounded-[2px] bg-[#eef3ef] px-2 py-0.5 text-xs font-semibold">
          {SERVICE_LABEL[enquiry.service_key] ?? enquiry.service_key}
        </span>
        Gửi lúc {formatDateTime(enquiry.created_at)}
        {enquiry.source_path ? ` qua ${enquiry.source_path}` : ""}
      </p>

      <dl className="mt-6 grid gap-4 border-t border-[#e3eee6] pt-5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold text-[#5b675f]">Điện thoại</dt>
          <dd className="mt-1 font-semibold">
            <a className={`text-[#15602b] underline ${focusRing}`} href={`tel:${enquiry.phone.replace(/\s+/g, "")}`}>
              {enquiry.phone}
            </a>
            <CopyButton value={enquiry.phone} label="Sao chép số điện thoại" />
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-[#5b675f]">Email</dt>
          <dd className="mt-1 break-all font-semibold">
            {enquiry.email ? (
              <>
                <a className={`text-[#15602b] underline ${focusRing}`} href={`mailto:${enquiry.email}`}>
                  {enquiry.email}
                </a>
                <CopyButton value={enquiry.email} label="Sao chép email" />
              </>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-[#5b675f]">Thời gian muốn được gọi</dt>
          <dd className="mt-1 font-semibold">{enquiry.preferred_contact_time || "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-[#5b675f]">Đồng ý chính sách riêng tư</dt>
          <dd className="mt-1 font-semibold">
            {enquiry.privacy_consent_at ? formatDateTime(enquiry.privacy_consent_at) : "Chưa có"}
          </dd>
        </div>
      </dl>

      <div className="mt-5 bg-[#f0f7f2] p-4">
        <h3 className="text-xs font-semibold text-[#5b675f]">Nội dung yêu cầu</h3>
        {details.length === 0 ? (
          <p className="mt-2 text-sm text-[#5b675f]">Không có nội dung chi tiết.</p>
        ) : (
          <dl className="mt-3 grid gap-3 text-sm">
            {details.map(([key, value]) => (
              <div key={key} className="grid gap-0.5 sm:grid-cols-[160px_1fr] sm:gap-3">
                <dt className="text-[#5b675f]">{humanizeKey(key)}</dt>
                <dd className="whitespace-pre-wrap break-words font-medium">{formatDetailValue(value)}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="mt-6 grid gap-4 border-t border-[#e3eee6] pt-5">
        <label className="grid gap-1.5 text-sm font-semibold sm:max-w-xs">
          Trạng thái
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as EnquiryStatus)}
            className={`min-h-11 rounded-[2px] border border-[#c9d8cc] bg-white px-3 font-normal ${focusRing}`}
          >
            {ENQUIRY_STATUSES.map((value) => (
              <option key={value} value={value}>{STATUS_LABEL[value]}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Ghi chú nội bộ
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={4}
            className={`rounded-[2px] border border-[#c9d8cc] px-3 py-2 font-normal ${focusRing}`}
          />
        </label>
        {error ? <p role="alert" className="text-sm text-[#9a3412]">{error}</p> : null}
        <div>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving || !dirty}
            className={`min-h-11 rounded-[2px] bg-[#1f7a3a] px-6 text-sm font-bold text-white hover:bg-[#15602b] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
          >
            {saving ? "Đang lưu…" : "Lưu"}
          </button>
        </div>
      </div>
    </section>
  )
}

type Props = { onNewCount: (count: number) => void }

export default function EnquiriesScreen({ onNewCount }: Props) {
  const [filter, setFilter] = useState<EnquiryStatus | "all">("all")
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const [rows, setRows] = useState<Enquiry[]>([])
  const [total, setTotal] = useState(0)
  const [counts, setCounts] = useState<EnquiryCounts | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState<Enquiry | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const mobile = useIsMobile()
  const onNewCountRef = useRef(onNewCount)
  onNewCountRef.current = onNewCount

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput)
      setPage(0)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")
    listEnquiries({ status: filter, search, page })
      .then((result) => {
        if (!active) return
        setRows(result.rows)
        setTotal(result.total)
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Không thể tải danh sách yêu cầu.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [filter, search, page, reloadKey])

  useEffect(() => {
    let active = true
    fetchEnquiryCounts()
      .then((result) => {
        if (!active) return
        setCounts(result)
        onNewCountRef.current(result.new)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [reloadKey])

  const handleSaved = useCallback<DetailProps["onSaved"]>((previous, patch) => {
    setRows((current) => current.map((row) => (row.id === patch.id ? { ...row, ...patch } : row)))
    setSelected((current) => (current && current.id === patch.id ? { ...current, ...patch } : current))
    if (previous !== patch.status) {
      setCounts((current) => {
        if (!current) return current
        const next = { ...current, [previous]: Math.max(0, current[previous] - 1), [patch.status]: current[patch.status] + 1 }
        onNewCountRef.current(next.new)
        return next
      })
    }
  }, [])

  const allCount = counts ? ENQUIRY_STATUSES.reduce((sum, status) => sum + counts[status], 0) : null
  const pageCount = Math.max(1, Math.ceil(total / ENQUIRY_PAGE_SIZE))
  const tabs: { key: EnquiryStatus | "all"; label: string; count: number | null }[] = [
    { key: "all", label: "Tất cả", count: allCount },
    ...ENQUIRY_STATUSES.map((status) => ({ key: status, label: STATUS_LABEL[status], count: counts ? counts[status] : null })),
  ]

  return (
    <div className="mx-auto max-w-[1280px]">
      <h1 className="font-display text-2xl sm:text-3xl">Yêu cầu khách hàng</h1>
      <p className="mt-2 text-sm text-[#5b675f]">
        {counts ? `${counts.new} yêu cầu mới từ biểu mẫu trên website` : "Yêu cầu từ biểu mẫu trên website"}
      </p>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(340px,440px)_1fr]">
        <div className="border border-[#d3e5d7] bg-white">
          <div className="grid gap-3 border-b border-[#e3eee6] p-4">
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Tìm tên, số điện thoại, email"
              aria-label="Tìm yêu cầu"
              className={`min-h-11 rounded-[2px] border border-[#c9d8cc] px-3 text-sm ${focusRing}`}
            />
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo trạng thái">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={filter === tab.key}
                  onClick={() => {
                    setFilter(tab.key)
                    setPage(0)
                  }}
                  className={`min-h-9 rounded-full px-3 text-xs font-semibold ${focusRing} ${filter === tab.key ? "bg-[#dcefe1] text-[#15602b]" : "text-[#566259] hover:bg-[#f0f7f2]"}`}
                >
                  {tab.label}
                  {tab.count !== null ? <span className="ml-1.5 text-[#7a857d]">{tab.count}</span> : null}
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <div className="p-4">
              <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
            </div>
          ) : loading ? (
            <ul aria-busy="true" aria-label="Đang tải">
              {Array.from({ length: 6 }, (_, index) => (
                <li key={index} className="border-b border-[#eef3ef] p-4">
                  <div className="h-4 w-1/2 animate-pulse bg-[#e3eee6]" />
                  <div className="mt-3 h-3 w-1/3 animate-pulse bg-[#eef3ef]" />
                  <div className="mt-3 h-3 w-5/6 animate-pulse bg-[#eef3ef]" />
                </li>
              ))}
            </ul>
          ) : rows.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#5b675f]">
              {search || filter !== "all" ? "Không tìm thấy yêu cầu phù hợp" : "Chưa có yêu cầu nào"}
            </p>
          ) : (
            <ul>
              {rows.map((row) => {
                const preview = previewText(row.details)
                return (
                  <li key={row.id} className="border-b border-[#eef3ef] last:border-b-0">
                    <button
                      type="button"
                      onClick={() => setSelected(row)}
                      aria-current={selected?.id === row.id ? "true" : undefined}
                      className={`block w-full px-4 py-3.5 text-left ${focusRing} ${selected?.id === row.id ? "bg-[#e6f3ea]" : "hover:bg-[#f7fbf8]"}`}
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate font-semibold">{row.contact_name}</span>
                        <span className="shrink-0 text-xs text-[#5b675f]">{formatReceived(row.created_at)}</span>
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-[2px] bg-[#eef3ef] px-2 py-0.5 text-xs">
                          {SERVICE_LABEL[row.service_key] ?? row.service_key}
                        </span>
                        <StatusPill label={STATUS_LABEL[row.status]} tone={STATUS_TONE[row.status]} />
                        <span className="text-xs text-[#5b675f]">{row.phone}</span>
                      </span>
                      {preview ? <span className="mt-1.5 line-clamp-2 block text-sm text-[#566259]">{preview}</span> : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          {!error && total > ENQUIRY_PAGE_SIZE ? (
            <div className="flex items-center justify-between gap-2 border-t border-[#e3eee6] p-3 text-sm">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                disabled={page === 0 || loading}
                className={`min-h-10 rounded-[2px] border border-[#c9d8cc] px-3 font-semibold disabled:opacity-40 ${focusRing}`}
              >
                Trước
              </button>
              <span className="text-[#5b675f]">Trang {page + 1} / {pageCount}</span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
                disabled={page >= pageCount - 1 || loading}
                className={`min-h-10 rounded-[2px] border border-[#c9d8cc] px-3 font-semibold disabled:opacity-40 ${focusRing}`}
              >
                Sau
              </button>
            </div>
          ) : null}
        </div>

        {selected ? (
          <EnquiryDetail
            key={selected.id}
            enquiry={selected}
            mobile={mobile}
            onClose={() => setSelected(null)}
            onSaved={handleSaved}
          />
        ) : (
          <div className="hidden border border-dashed border-[#c9d8cc] p-10 text-center text-sm text-[#5b675f] lg:block">
            Chọn một yêu cầu để xem chi tiết
          </div>
        )}
      </div>
    </div>
  )
}
