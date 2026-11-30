const pad = (value: number) => String(value).padStart(2, "0")

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return `${pad(date.getHours())}:${pad(date.getMinutes())}, ${formatDate(iso)}`
}

/** "3 giờ trước" for the last 24 hours, otherwise the calendar date. */
export function formatReceived(iso: string, now = Date.now()): string {
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return "—"
  const minutes = Math.floor((now - time) / 60000)
  if (minutes < 1) return "Vừa xong"
  if (minutes < 60) return `${minutes} phút trước`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} giờ trước`
  return formatDate(iso)
}

export function formatVnd(amount: number): string {
  return `${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ₫`
}

export function formatDuration(days: number, nights: number): string {
  return `${days}N${nights}Đ`
}

export function humanizeKey(key: string): string {
  const text = key.replace(/_/g, " ").trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatDetailValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—"
  if (typeof value === "boolean") return value ? "Có" : "Không"
  if (typeof value === "string" || typeof value === "number") return String(value)
  if (Array.isArray(value)) return value.map(formatDetailValue).join(", ")
  return JSON.stringify(value)
}
