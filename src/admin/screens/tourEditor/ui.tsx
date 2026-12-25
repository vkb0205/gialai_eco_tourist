import { createContext, useContext, type ReactNode } from "react"
import type { Bi, Destination } from "@/admin/data/tourEditor"

export type Lang = "vi" | "en"

export type EditorContextValue = {
  lang: Lang
  destinations: Destination[]
  /** Opens the "add destination" dialog; calls back with the new id. */
  requestDestination: (onCreated: (id: string) => void) => void
}

export const EditorContext = createContext<EditorContextValue>({
  lang: "vi",
  destinations: [],
  requestDestination: () => undefined,
})
export const useEditor = () => useContext(EditorContext)

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f7a3a]"
export const inputCls = `block w-full min-h-11 rounded-[2px] border border-[#c9d8cc] bg-white px-3 py-2 text-sm text-[#183024] placeholder:text-[#9aa59e] disabled:bg-[#f3f6f4] ${focusRing}`
export const buttonCls = `min-h-10 rounded-[2px] border border-[#c9d8cc] bg-white px-3 text-sm font-semibold text-[#183024] transition hover:border-[#1f7a3a] hover:text-[#15602b] disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`
export const addCls = `inline-flex min-h-10 items-center gap-1.5 rounded-[2px] px-2 text-sm font-bold text-[#1f7a3a] hover:bg-[#f0f9f3] ${focusRing}`

export function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

export function patchAt<T>(list: T[], index: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item))
}

export function removeAt<T>(list: T[], index: number): T[] {
  return list.filter((_, i) => i !== index)
}

export function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-36 border border-[#d3e5d7] bg-white p-5 sm:p-6">
      <h2 className="font-display text-xl">{title}</h2>
      {description ? <p className="mt-1 text-sm text-[#5b675f]">{description}</p> : null}
      <div className="mt-5 grid gap-5">{children}</div>
    </section>
  )
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="text-sm font-bold text-[#183024]">{children}</h3>
}

type FieldProps = {
  label: string
  error?: string
  required?: boolean
  hint?: string
  missingEn?: boolean
  className?: string
  children: ReactNode
}

export function Field({ label, error, required, hint, missingEn, className = "", children }: FieldProps) {
  return (
    <label className={`grid content-start gap-1.5 ${className}`} data-invalid={error ? "true" : undefined}>
      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#183024]">
        {label}
        {required ? <span aria-hidden="true" className="text-[#b42318]">*</span> : null}
        {missingEn ? (
          <span className="rounded-full bg-[#fff1c2] px-2 py-0.5 text-[11px] font-bold text-[#7a4b00]">Chưa có tiếng Anh</span>
        ) : null}
      </span>
      {children}
      {hint && !error ? <span className="text-xs text-[#5b675f]">{hint}</span> : null}
      {error ? <span className="text-xs font-semibold text-[#b42318]" role="alert">{error}</span> : null}
    </label>
  )
}

type TextProps = {
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
  hint?: string
  placeholder?: string
  type?: string
  inputMode?: "numeric" | "decimal" | "text"
  suffix?: string
  className?: string
}

export function TextField({ label, value, onChange, error, required, hint, placeholder, type = "text", inputMode, suffix, className }: TextProps) {
  return (
    <Field label={label} error={error} required={required} hint={hint} className={className}>
      <span className="relative block">
        <input
          type={type}
          inputMode={inputMode}
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputCls} ${suffix ? "pr-14" : ""} ${error ? "border-[#b42318]" : ""}`}
        />
        {suffix ? <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-[#7a857d]">{suffix}</span> : null}
      </span>
    </Field>
  )
}

type BiProps = {
  label: string
  value: Bi
  onChange: (value: Bi) => void
  multiline?: boolean
  rows?: number
  error?: string
  required?: boolean
  hint?: string
  placeholder?: string
  className?: string
  /** Label is only for assistive technology (used inside list rows). */
  bare?: boolean
}

/** Text input that shows Vietnamese or English depending on the global switch. */
export function BiField({ label, value, onChange, multiline, rows = 3, error, required, hint, placeholder, className = "", bare }: BiProps) {
  const { lang } = useEditor()
  const current = value[lang]
  const missingEn = value.vi.trim() !== "" && value.en.trim() === ""
  const set = (next: string) => onChange({ ...value, [lang]: next })
  const common = {
    value: current,
    "aria-label": bare ? `${label} (${lang === "vi" ? "Tiếng Việt" : "English"})` : undefined,
    "aria-invalid": error ? true : undefined,
    placeholder: lang === "en" ? value.vi || placeholder : placeholder,
    lang,
    className: `${inputCls} ${error ? "border-[#b42318]" : ""} ${lang === "en" && missingEn ? "border-[#e5b94a] bg-[#fffaf0]" : ""}`,
  }
  const control = multiline ? (
    <textarea {...common} rows={rows} onChange={(event) => set(event.target.value)} />
  ) : (
    <input {...common} type="text" onChange={(event) => set(event.target.value)} />
  )
  if (bare) {
    return (
      <div className={className} data-invalid={error ? "true" : undefined}>
        {control}
        {error ? <span className="mt-1 block text-xs font-semibold text-[#b42318]" role="alert">{error}</span> : null}
      </div>
    )
  }
  return (
    <Field label={label} error={error} required={required} hint={hint} missingEn={missingEn} className={className}>
      {control}
    </Field>
  )
}

type SelectProps = {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  error?: string
  required?: boolean
  className?: string
  bare?: boolean
}

export function SelectField({ label, value, onChange, options, placeholder, error, required, className, bare }: SelectProps) {
  const control = (
    <select
      value={value}
      aria-label={bare ? label : undefined}
      aria-invalid={error ? true : undefined}
      onChange={(event) => onChange(event.target.value)}
      className={`${inputCls} ${error ? "border-[#b42318]" : ""}`}
    >
      {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  )
  if (bare) return <div className={className} data-invalid={error ? "true" : undefined}>{control}</div>
  return (
    <Field label={label} error={error} required={required} className={className}>
      {control}
    </Field>
  )
}

const NEW_DESTINATION = "__new__"

export function DestinationSelect({ label, value, onChange, placeholder = "— Chưa chọn —", error, bare, className }: {
  label: string
  value: string
  onChange: (id: string) => void
  placeholder?: string
  error?: string
  bare?: boolean
  className?: string
}) {
  const { destinations, requestDestination } = useEditor()
  const options = destinations.map((d) => ({ value: d.id, label: d.name }))
  return (
    <SelectField
      label={label}
      value={value}
      placeholder={placeholder}
      error={error}
      bare={bare}
      className={className}
      options={[...options, { value: NEW_DESTINATION, label: "+ Thêm điểm đến" }]}
      onChange={(next) => {
        if (next === NEW_DESTINATION) requestDestination(onChange)
        else onChange(next)
      }}
    />
  )
}

export function RowControls({ index, length, onMove, onRemove, what }: {
  index: number
  length: number
  onMove: (delta: number) => void
  onRemove: () => void
  what: string
}) {
  const small = `grid size-9 place-items-center rounded-[2px] border border-[#c9d8cc] bg-white text-sm text-[#183024] hover:border-[#1f7a3a] disabled:cursor-not-allowed disabled:opacity-30 ${focusRing}`
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" className={small} disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Chuyển ${what} lên`}>↑</button>
      <button type="button" className={small} disabled={index === length - 1} onClick={() => onMove(1)} aria-label={`Chuyển ${what} xuống`}>↓</button>
      <button type="button" className={`${small} text-[#b42318] hover:border-[#b42318]`} onClick={onRemove} aria-label={`Xoá ${what}`}>✕</button>
    </div>
  )
}

export function Chip({ active, onClick, children, label }: { active: boolean; onClick: () => void; children: ReactNode; label?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={`min-h-9 rounded-full border px-3.5 text-sm font-semibold transition ${focusRing} ${active ? "border-[#1f7a3a] bg-[#dcefe1] text-[#15602b]" : "border-[#c9d8cc] bg-white text-[#566259] hover:border-[#1f7a3a]"}`}
    >
      {active ? "✓ " : ""}
      {children}
    </button>
  )
}
