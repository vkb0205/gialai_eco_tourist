import { useId, useRef } from "react"
import { useFocusTrap } from "@/admin/components/useFocusTrap"

type Props = {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog(props: Props) {
  const { open, title, message, confirmLabel, cancelLabel = "Hủy", danger, onConfirm, onCancel } = props
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useFocusTrap(ref, open, onCancel)
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#183024]/40 p-4">
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full max-w-md rounded-[2px] border border-[#d3e5d7] bg-white p-6 shadow-card"
      >
        <h2 id={titleId} className="font-display text-lg">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-[#5b675f]">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 rounded-[2px] border border-[#c9d8cc] px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f7a3a]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-10 rounded-[2px] px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f7a3a] ${danger ? "bg-[#b42318] hover:bg-[#912018]" : "bg-[#1f7a3a] hover:bg-[#15602b]"}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
