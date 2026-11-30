import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react"
import ConfirmDialog from "@/admin/components/ConfirmDialog"
import ErrorState from "@/admin/components/ErrorState"
import StatusPill, { type PillTone } from "@/admin/components/StatusPill"
import { useToast } from "@/admin/components/Toast"
import { useFocusTrap } from "@/admin/components/useFocusTrap"
import {
  MAX_COVER_BYTES,
  createDestination,
  createRegion,
  deleteDestination,
  deleteRegion,
  fetchDestinations,
  fetchRegions,
  reorderRegions,
  slugify,
  toRegionMessage,
  updateDestination,
  updateRegion,
  uploadRegionCover,
  type AdminDestination,
  type AdminRegion,
  type RegionInput,
  type RegionStatus,
} from "@/admin/data/regions"

const STATUS_LABEL: Record<RegionStatus, string> = { published: "Đã xuất bản", archived: "Lưu trữ" }
const STATUS_TONE: Record<RegionStatus, PillTone> = { published: "teal", archived: "gray" }
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f7a3a]"
const inputClass = `min-h-10 w-full rounded-[2px] border border-[#c9d8cc] bg-white px-3 text-sm ${focusRing}`
const btnGhost = `min-h-10 rounded-[2px] border border-[#c9d8cc] px-3 text-sm font-semibold hover:border-[#1f7a3a] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`
const btnPrimary = `min-h-10 rounded-[2px] bg-[#1f7a3a] px-4 text-sm font-bold text-white hover:bg-[#15602b] disabled:opacity-60 ${focusRing}`

function Skeleton({ rows }: { rows: number }) {
  return (
    <div aria-busy="true" className="grid gap-2" role="status">
      <span className="sr-only">Đang tải…</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-14 animate-pulse bg-[#e4eee7]" />
      ))}
    </div>
  )
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      {children}
      {hint ? <span className="text-xs font-normal text-[#5b675f]">{hint}</span> : null}
    </label>
  )
}

type DrawerProps = {
  region: AdminRegion | null // null = create
  nextSortOrder: number
  onClose: () => void
  onSaved: () => void
}

function RegionDrawer({ region, nextSortOrder, onClose, onSaved }: DrawerProps) {
  const toast = useToast()
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useFocusTrap(ref, true, onClose)
  const [name, setName] = useState(region?.name ?? "")
  const [nameEn, setNameEn] = useState(region?.nameEn ?? "")
  const [characterisation, setCharacterisation] = useState(region?.characterisation ?? "")
  const [characterisationEn, setCharacterisationEn] = useState(region?.characterisationEn ?? "")
  const [slug, setSlug] = useState(region?.slug ?? "")
  const [slugTouched, setSlugTouched] = useState(Boolean(region))
  const [sortOrder, setSortOrder] = useState(String(region?.sortOrder ?? nextSortOrder))
  const [status, setStatus] = useState<RegionStatus>(region?.status ?? "published")
  const [coverPath, setCoverPath] = useState<string | null>(region?.coverPath ?? null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(region?.coverUrl ?? null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const slugLocked = Boolean(region && region.tourCount > 0)

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function onName(value: string) {
    setName(value)
    if (!slugTouched) setSlug(slugify(value))
  }

  function onFile(next: File | null) {
    if (!next) return
    if (!next.type.startsWith("image/")) return setError("Vui lòng chọn tệp hình ảnh.")
    if (next.size > MAX_COVER_BYTES) return setError("Ảnh vượt quá 5 MB.")
    setError("")
    setFile(next)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError("")
    const finalSlug = slug.trim()
    if (!name.trim()) return setError("Vui lòng nhập tên khu vực.")
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(finalSlug)) {
      return setError("Mã đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang.")
    }
    const order = Number.parseInt(sortOrder, 10)
    if (Number.isNaN(order)) return setError("Thứ tự phải là một số.")
    setSaving(true)
    try {
      let cover = coverPath
      if (file) cover = await uploadRegionCover(finalSlug, file)
      const input: RegionInput = { name, nameEn, characterisation, characterisationEn, sortOrder: order, status, coverPath: cover }
      if (region) await updateRegion(region.slug, input, slugLocked ? undefined : finalSlug)
      else await createRegion(finalSlug, input)
      toast.show("Đã lưu")
      onSaved()
    } catch (caught) {
      const own = caught instanceof Error && !("code" in caught) && !(caught instanceof TypeError)
      setError(own ? caught.message : toRegionMessage(caught, "Không thể lưu khu vực. Vui lòng thử lại."))
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#183024]/40">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="h-full w-full max-w-lg overflow-y-auto border-l border-[#d3e5d7] bg-white p-6 shadow-card"
      >
        <h2 id={titleId} className="font-display text-xl">{region ? "Sửa khu vực" : "Thêm khu vực"}</h2>
        <form className="mt-5 grid gap-4" onSubmit={(event) => void submit(event)}>
          <Field label="Tên (tiếng Việt)">
            <input className={inputClass} value={name} onChange={(event) => onName(event.target.value)} required />
          </Field>
          <Field label="Tên (tiếng Anh)">
            <input className={inputClass} value={nameEn} onChange={(event) => setNameEn(event.target.value)} />
          </Field>
          <Field
            label="Mã đường dẫn (slug)"
            hint={slugLocked ? `Không thể đổi vì đang có ${region?.tourCount} tour dùng khu vực này.` : undefined}
          >
            <input
              className={`${inputClass} ${slugLocked ? "bg-[#f0f4f1] text-[#5b675f]" : ""}`}
              value={slug}
              readOnly={slugLocked}
              onChange={(event) => {
                setSlugTouched(true)
                setSlug(event.target.value)
              }}
            />
          </Field>
          <Field label="Mô tả (tiếng Việt)">
            <textarea className={`${inputClass} py-2`} rows={3} value={characterisation} onChange={(event) => setCharacterisation(event.target.value)} />
          </Field>
          <Field label="Mô tả (tiếng Anh)">
            <textarea className={`${inputClass} py-2`} rows={3} value={characterisationEn} onChange={(event) => setCharacterisationEn(event.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Thứ tự">
              <input className={inputClass} type="number" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} />
            </Field>
            <Field label="Trạng thái">
              <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as RegionStatus)}>
                {(Object.keys(STATUS_LABEL) as RegionStatus[]).map((key) => (
                  <option key={key} value={key}>{STATUS_LABEL[key]}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Ảnh bìa" hint="Tệp hình ảnh, tối đa 5 MB.">
            <div className="flex items-center gap-4">
              {preview ? (
                <img src={preview} alt="" className="h-20 w-28 object-cover" />
              ) : (
                <div aria-hidden="true" className="h-20 w-28 bg-[#d4e6d9]" />
              )}
              <input
                accept="image/*"
                className="text-sm font-normal"
                type="file"
                onChange={(event) => onFile(event.target.files?.[0] ?? null)}
              />
            </div>
          </Field>
          {error ? <p role="alert" className="border-l-2 border-[#c2410c] bg-[#fff7f3] px-3 py-2 text-sm text-[#7c2d12]">{error}</p> : null}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className={btnGhost} onClick={onClose} disabled={saving}>Hủy</button>
            <button type="submit" className={btnPrimary} disabled={saving}>{saving ? "Đang lưu…" : "Lưu"}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function RegionsTab() {
  const toast = useToast()
  const [regions, setRegions] = useState<AdminRegion[] | null>(null)
  const [error, setError] = useState("")
  const [editing, setEditing] = useState<AdminRegion | "new" | null>(null)
  const [pendingDelete, setPendingDelete] = useState<AdminRegion | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setError("")
    try {
      setRegions(await fetchRegions())
    } catch (caught) {
      setError(toRegionMessage(caught, "Không thể tải danh sách khu vực."))
    }
  }, [])
  useEffect(() => {
    void load()
  }, [load])

  async function move(index: number, delta: -1 | 1) {
    if (!regions || busy) return
    const target = index + delta
    if (target < 0 || target >= regions.length) return
    const next = [...regions]
    ;[next[index], next[target]] = [next[target], next[index]]
    setBusy(true)
    try {
      await reorderRegions(next.map((region) => region.slug))
      toast.show("Đã lưu")
      await load()
    } catch (caught) {
      toast.show(toRegionMessage(caught, "Không thể đổi thứ tự."), "error")
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    const target = pendingDelete
    if (!target) return
    setPendingDelete(null)
    try {
      await deleteRegion(target.slug)
      toast.show("Đã xoá khu vực")
      await load()
    } catch (caught) {
      toast.show(toRegionMessage(caught, "Không thể xoá khu vực."), "error")
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />
  if (!regions) return <Skeleton rows={5} />

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-[#5b675f]">{regions.length} khu vực</p>
        <button type="button" className={btnPrimary} onClick={() => setEditing("new")}>+ Thêm khu vực</button>
      </div>
      {regions.length === 0 ? (
        <p className="border border-dashed border-[#c9d8cc] bg-white p-8 text-center text-sm text-[#5b675f]">
          Chưa có khu vực nào. Hãy thêm khu vực đầu tiên.
        </p>
      ) : (
        <ul className="grid gap-2">
          {regions.map((region, index) => (
            <li key={region.slug} className="flex flex-wrap items-center gap-3 border border-[#d3e5d7] bg-white p-3">
              {region.coverUrl ? (
                <img src={region.coverUrl} alt="" loading="lazy" className="h-14 w-20 object-cover" />
              ) : (
                <div aria-hidden="true" className="h-14 w-20 bg-[#d4e6d9]" />
              )}
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-semibold">{region.name}</p>
                <p className="truncate text-xs text-[#5b675f]">{region.nameEn || "Thiếu tiếng Anh"} · {region.slug}</p>
              </div>
              <span className="text-sm text-[#5b675f]">{region.tourCount} tour</span>
              <StatusPill label={STATUS_LABEL[region.status]} tone={STATUS_TONE[region.status]} />
              <span className="w-8 text-center text-sm text-[#5b675f]" title="Thứ tự">#{region.sortOrder}</span>
              <div className="flex items-center gap-1">
                <button type="button" aria-label={`Đưa ${region.name} lên`} className={`${btnGhost} px-2`} disabled={busy || index === 0} onClick={() => void move(index, -1)}>↑</button>
                <button type="button" aria-label={`Đưa ${region.name} xuống`} className={`${btnGhost} px-2`} disabled={busy || index === regions.length - 1} onClick={() => void move(index, 1)}>↓</button>
                <button type="button" className={btnGhost} onClick={() => setEditing(region)}>Sửa</button>
                <button
                  type="button"
                  className={`${btnGhost} text-[#b42318]`}
                  disabled={region.tourCount > 0}
                  title={region.tourCount > 0 ? `Đang có ${region.tourCount} tour dùng khu vực này` : undefined}
                  onClick={() => setPendingDelete(region)}
                >
                  Xoá
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing ? (
        <RegionDrawer
          region={editing === "new" ? null : editing}
          nextSortOrder={regions.reduce((max, region) => Math.max(max, region.sortOrder), 0) + 1}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            void load()
          }}
        />
      ) : null}
      <ConfirmDialog
        open={pendingDelete !== null}
        danger
        title="Xoá khu vực?"
        message={`Khu vực "${pendingDelete?.name ?? ""}" sẽ bị xoá vĩnh viễn.`}
        confirmLabel="Xoá"
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}

function DestinationsTab() {
  const toast = useToast()
  const [items, setItems] = useState<AdminDestination[] | null>(null)
  const [error, setError] = useState("")
  const [query, setQuery] = useState("")
  const [missingEn, setMissingEn] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState("")
  const [draftEn, setDraftEn] = useState("")
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<AdminDestination | null>(null)

  const load = useCallback(async () => {
    setError("")
    try {
      setItems(await fetchDestinations())
    } catch (caught) {
      setError(toRegionMessage(caught, "Không thể tải danh sách điểm đến."))
    }
  }, [])
  useEffect(() => {
    void load()
  }, [load])

  const visible = useMemo(() => {
    if (!items) return []
    const needle = slugify(query).replace(/-/g, " ")
    return items.filter((item) => {
      if (missingEn && item.nameEn.trim()) return false
      if (!needle) return true
      return `${slugify(item.name)} ${slugify(item.nameEn)}`.replace(/-/g, " ").includes(needle)
    })
  }, [items, query, missingEn])

  function startEdit(item: AdminDestination) {
    setAdding(false)
    setEditId(item.id)
    setDraftName(item.name)
    setDraftEn(item.nameEn)
  }
  function startAdd() {
    setEditId(null)
    setAdding(true)
    setDraftName("")
    setDraftEn("")
  }
  function cancel() {
    setEditId(null)
    setAdding(false)
  }

  async function save() {
    if (!draftName.trim()) return toast.show("Vui lòng nhập tên điểm đến.", "error")
    setSaving(true)
    try {
      if (adding) await createDestination(draftName, draftEn)
      else if (editId) await updateDestination(editId, draftName, draftEn)
      toast.show("Đã lưu")
      cancel()
      await load()
    } catch (caught) {
      toast.show(toRegionMessage(caught, "Không thể lưu điểm đến."), "error")
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    const target = pendingDelete
    if (!target) return
    setPendingDelete(null)
    try {
      await deleteDestination(target.id)
      toast.show("Đã xoá điểm đến")
      await load()
    } catch (caught) {
      toast.show(toRegionMessage(caught, "Không thể xoá điểm đến."), "error")
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />
  if (!items) return <Skeleton rows={6} />

  const editor = (
    <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
      <input aria-label="Tên điểm đến" className={inputClass} placeholder="Tên (tiếng Việt)" value={draftName} onChange={(event) => setDraftName(event.target.value)} />
      <input aria-label="Tên tiếng Anh" className={inputClass} placeholder="Tên (tiếng Anh)" value={draftEn} onChange={(event) => setDraftEn(event.target.value)} />
      <div className="flex gap-2">
        <button type="button" className={btnPrimary} onClick={() => void save()} disabled={saving}>{saving ? "Đang lưu…" : "Lưu"}</button>
        <button type="button" className={btnGhost} onClick={cancel} disabled={saving}>Hủy</button>
      </div>
    </div>
  )

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          aria-label="Tìm điểm đến"
          className={`${inputClass} max-w-xs`}
          placeholder="Tìm điểm đến"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={missingEn} onChange={(event) => setMissingEn(event.target.checked)} />
          Thiếu tiếng Anh
        </label>
        <span className="text-sm text-[#5b675f]">Hiển thị {visible.length} trong {items.length} điểm đến</span>
        <button type="button" className={`${btnPrimary} ml-auto`} onClick={startAdd}>+ Thêm điểm đến</button>
      </div>
      {adding ? <div className="mb-2 border border-[#1f7a3a] bg-white p-3">{editor}</div> : null}
      {visible.length === 0 ? (
        <p className="border border-dashed border-[#c9d8cc] bg-white p-8 text-center text-sm text-[#5b675f]">
          {items.length === 0 ? "Chưa có điểm đến nào." : "Không có điểm đến phù hợp."}
        </p>
      ) : (
        <ul className="grid gap-2">
          {visible.map((item) =>
            editId === item.id ? (
              <li key={item.id} className="border border-[#1f7a3a] bg-white p-3">{editor}</li>
            ) : (
              <li key={item.id} className="flex flex-wrap items-center gap-3 border border-[#d3e5d7] bg-white p-3">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="truncate font-semibold">{item.name}</p>
                  <p className="truncate text-xs text-[#5b675f]">{item.nameEn || "Thiếu tiếng Anh"}</p>
                </div>
                <span className="text-sm text-[#5b675f]">{item.usage > 0 ? `${item.usage} lượt dùng` : "Chưa dùng"}</span>
                <div className="flex gap-1">
                  <button type="button" className={btnGhost} onClick={() => startEdit(item)}>Sửa</button>
                  <button
                    type="button"
                    className={`${btnGhost} text-[#b42318]`}
                    disabled={item.usage > 0}
                    title={item.usage > 0 ? `Đang được dùng ${item.usage} lần trong các tour` : undefined}
                    onClick={() => setPendingDelete(item)}
                  >
                    Xoá
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        danger
        title="Xoá điểm đến?"
        message={`Điểm đến "${pendingDelete?.name ?? ""}" sẽ bị xoá vĩnh viễn.`}
        confirmLabel="Xoá"
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}

export default function RegionsScreen() {
  const [tab, setTab] = useState<"regions" | "destinations">("regions")
  const tabs = [
    { key: "regions", label: "Khu vực" },
    { key: "destinations", label: "Điểm đến" },
  ] as const

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-2xl sm:text-3xl">Khu vực &amp; điểm đến</h1>
      <p className="mt-2 text-sm text-[#5b675f]">Dùng chung cho tất cả tour.</p>
      <div role="tablist" aria-label="Khu vực và điểm đến" className="mt-6 mb-5 flex gap-1 border-b border-[#d3e5d7]">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold ${focusRing} ${tab === item.key ? "border-[#1f7a3a] text-[#15602b]" : "border-transparent text-[#566259] hover:text-[#183024]"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === "regions" ? <RegionsTab /> : <DestinationsTab />}
    </div>
  )
}
