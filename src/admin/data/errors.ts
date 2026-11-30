import { supabase } from "@/lib/supabase"

export function requireClient() {
  if (!supabase) throw new Error("Supabase chưa được cấu hình.")
  return supabase
}

/** Turns a Supabase/PostgREST error into a Vietnamese message. */
export function toViMessage(error: unknown, fallback: string): string {
  const code = (error as { code?: string } | null)?.code
  if (code === "42501" || code === "PGRST301") {
    return "Bạn không có quyền thực hiện thao tác này."
  }
  if (error instanceof TypeError) {
    return "Không thể kết nối. Vui lòng kiểm tra mạng và thử lại."
  }
  return fallback
}
