import { useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { useFocusTrap } from "@/admin/components/useFocusTrap"
import { createDestination, type Destination } from "@/admin/data/tourEditor"
import { focusRing, inputCls } from "@/admin/screens/tourEditor/ui"

function Shell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useFocusTrap(ref, true, onClose)
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#183024]/40 p-4">
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="w-full max-w-md rounded-[2px] border border-[#d3e5d7] bg-white p-6 shadow-card">
        <h2 id={titleId} className="font-display text-lg">{title}</h2>
        {children}
      </div>
    </div>
  )
}

const cancelCls = `min-h-10 rounded-[2px] border border-[#c9d8cc] px-4 text-sm font-semibold ${focusRing}`

export function NewDestinationDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (destination: Destination) => void }) {
  const [name, setName] = useState("")
  const [nameEn, setNameEn] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      setError("Nhập tên điểm đến.")
      return
    }
    setBusy(true)
    setError("")
    try {
      onCreated(await createDestination(name, nameEn))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không thể thêm điểm đến.")
      setBusy(false)
    }
  }

  return (
    <Shell title="Thêm điểm đến" onClose={onClose}>
      <form onSubmit={(event) => void submit(event)} className="mt-4 grid gap-4">
        <label className="grid gap-1.5 text-sm font-semibold">
          Tên điểm đến (tiếng Việt)
          <input value={name} onChange={(event) => setName(event.target.value)} className={inputCls} />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Tên tiếng Anh (tuỳ chọn)
          <input value={nameEn} onChange={(event) => setNameEn(event.target.value)} className={inputCls} />
        </label>
        {error ? <p className="text-xs font-semibold text-[#b42318]" role="alert">{error}</p> : null}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={cancelCls}>Hủy</button>
          <button type="submit" disabled={busy} className={`min-h-10 rounded-[2px] bg-[#1f7a3a] px-4 text-sm font-bold text-white hover:bg-[#15602b] disabled:opacity-60 ${focusRing}`}>
            {busy ? "Đang thêm…" : "Thêm"}
          </button>
        </div>
      </form>
    </Shell>
  )
}

export function DeleteTourDialog({ slug, busy, error, onClose, onConfirm }: { slug: string; busy: boolean; error: string; onClose: () => void; onConfirm: () => void }) {
  const [typed, setTyped] = useState("")
  return (
    <Shell title="Xoá tour này?" onClose={onClose}>
      <p className="mt-3 text-sm leading-6 text-[#5b675f]">
        Tour và toàn bộ giá, lịch trình, hình ảnh gắn kèm sẽ bị xoá vĩnh viễn. Để xác nhận, nhập slug <strong className="text-[#183024]">{slug}</strong>.
      </p>
      <input aria-label="Nhập slug để xác nhận" value={typed} onChange={(event) => setTyped(event.target.value)} className={`${inputCls} mt-4`} />
      {error ? <p className="mt-2 text-xs font-semibold text-[#b42318]" role="alert">{error}</p> : null}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onClose} className={cancelCls}>Hủy</button>
        <button
          type="button"
          disabled={busy || typed.trim() !== slug}
          onClick={onConfirm}
          className={`min-h-10 rounded-[2px] bg-[#b42318] px-4 text-sm font-bold text-white hover:bg-[#912018] disabled:opacity-40 ${focusRing}`}
        >
          {busy ? "Đang xoá…" : "Xoá tour"}
        </button>
      </div>
    </Shell>
  )
}
