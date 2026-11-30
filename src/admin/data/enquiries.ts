import { requireClient, toViMessage } from "@/admin/data/errors"

export const ENQUIRY_STATUSES = ["new", "in_progress", "contacted", "closed", "spam"] as const
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]
export type EnquiryServiceKey = "general" | "car" | "visa" | "flight"

export type Enquiry = {
  id: string
  service_key: EnquiryServiceKey
  contact_name: string
  phone: string
  email: string | null
  preferred_contact_time: string | null
  details: Record<string, unknown> | null
  source_path: string | null
  privacy_consent_at: string | null
  status: EnquiryStatus
  internal_notes: string | null
  created_at: string
  updated_at: string
}

export const ENQUIRY_PAGE_SIZE = 25
export type EnquiryCounts = Record<EnquiryStatus, number>

const COLUMNS =
  "id, service_key, contact_name, phone, email, preferred_contact_time, details, source_path, privacy_consent_at, status, internal_notes, created_at, updated_at"

/** Strips characters that would break a PostgREST `or` filter or act as wildcards. */
function cleanSearch(search: string) {
  return search.replace(/[,()%*_\\"]/g, " ").trim()
}

export async function listEnquiries(params: {
  status: EnquiryStatus | "all"
  search: string
  page: number
}): Promise<{ rows: Enquiry[]; total: number }> {
  const client = requireClient()
  let query = client
    .from("service_submissions")
    .select(COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
  if (params.status !== "all") query = query.eq("status", params.status)
  const term = cleanSearch(params.search)
  if (term) {
    query = query.or(
      `contact_name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`,
    )
  }
  const from = params.page * ENQUIRY_PAGE_SIZE
  const { data, count, error } = await query.range(from, from + ENQUIRY_PAGE_SIZE - 1)
  if (error) throw new Error(toViMessage(error, "Không thể tải danh sách yêu cầu."))
  return { rows: (data ?? []) as Enquiry[], total: count ?? 0 }
}

export async function fetchEnquiryCounts(): Promise<EnquiryCounts> {
  const client = requireClient()
  const results = await Promise.all(
    ENQUIRY_STATUSES.map((status) =>
      client
        .from("service_submissions")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  )
  const counts = {} as EnquiryCounts
  results.forEach((result, index) => {
    if (result.error) throw new Error(toViMessage(result.error, "Không thể tải số liệu."))
    counts[ENQUIRY_STATUSES[index]] = result.count ?? 0
  })
  return counts
}

export async function fetchNewEnquiryCount(): Promise<number> {
  const { count, error } = await requireClient()
    .from("service_submissions")
    .select("id", { count: "exact", head: true })
    .eq("status", "new")
  if (error) throw new Error(toViMessage(error, "Không thể tải số liệu."))
  return count ?? 0
}

export async function updateEnquiry(
  id: string,
  patch: { status: EnquiryStatus; internal_notes: string },
): Promise<Pick<Enquiry, "id" | "status" | "internal_notes" | "updated_at">> {
  const { data, error } = await requireClient()
    .from("service_submissions")
    .update({ status: patch.status, internal_notes: patch.internal_notes })
    .eq("id", id)
    .select("id, status, internal_notes, updated_at")
    .single()
  if (error) throw new Error(toViMessage(error, "Không thể lưu thay đổi. Vui lòng thử lại."))
  return data as Pick<Enquiry, "id" | "status" | "internal_notes" | "updated_at">
}
