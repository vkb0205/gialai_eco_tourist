import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react"

type ToastKind = "success" | "error"
type ToastItem = { id: number; kind: ToastKind; message: string }
type ToastApi = { show: (message: string, kind?: ToastKind) => void }

const ToastContext = createContext<ToastApi>({ show: () => undefined })

export function useToast(): ToastApi {
  return useContext(ToastContext)
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const show = useCallback((message: string, kind: ToastKind = "success") => {
    const id = nextId.current++
    setItems((current) => [...current, { id, kind, message }])
    window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 4500)
  }, [])
  const api = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[70] grid max-w-[calc(100vw-2.5rem)] gap-2">
        {items.map((item) => (
          <p
            key={item.id}
            role={item.kind === "error" ? "alert" : "status"}
            className={`pointer-events-auto border-l-2 bg-white px-4 py-3 text-sm shadow-card ${item.kind === "error" ? "border-[#c2410c] text-[#7c2d12]" : "border-[#1f7a3a] text-[#183024]"}`}
          >
            {item.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
