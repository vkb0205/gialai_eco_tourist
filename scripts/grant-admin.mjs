/**
 * Grant or revoke the server-managed admin role for a Supabase Auth user.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SECRET_KEY=... node scripts/grant-admin.mjs staff@example.com
 *   SUPABASE_URL=... SUPABASE_SECRET_KEY=... node scripts/grant-admin.mjs --revoke staff@example.com
 *
 * SUPABASE_SECRET_KEY is a server-only service-role/secret key. Never expose it
 * in browser code or use a VITE_ prefixed environment variable for it.
 */
import { createClient } from "@supabase/supabase-js"

const args = process.argv.slice(2)
const revoke = args.includes("--revoke")
const emails = args.filter((argument) => argument !== "--revoke")

if (emails.length !== 1 || !emails[0].includes("@")) {
  console.error("Lỗi: cung cấp một email. Dùng --revoke trước hoặc sau email để thu hồi quyền.")
  console.error("Ví dụ: node scripts/grant-admin.mjs nhanvien@example.com")
  process.exitCode = 1
} else if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
  console.error("Lỗi: cần đặt SUPABASE_URL và SUPABASE_SECRET_KEY trong môi trường chạy script.")
  process.exitCode = 1
} else {
  try {
    const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const email = emails[0].trim().toLowerCase()
    const perPage = 1000
    let page = 1
    let user = null

    while (!user) {
      const { data, error } = await client.auth.admin.listUsers({ page, perPage })
      if (error) throw new Error(`Không thể tìm tài khoản: ${error.message}`)
      user = data.users.find((candidate) => candidate.email?.toLowerCase() === email) ?? null
      if (user || data.users.length < perPage) break
      page += 1
    }

    if (!user) {
      throw new Error(`Không tìm thấy tài khoản Supabase Auth có email ${email}.`)
    }

    const appMetadata = { ...user.app_metadata }
    if (revoke) {
      delete appMetadata.role
    } else {
      appMetadata.role = "admin"
    }

    const { error } = await client.auth.admin.updateUserById(user.id, {
      app_metadata: appMetadata,
    })
    if (error) throw new Error(`Không thể cập nhật tài khoản: ${error.message}`)

    console.log(revoke ? `Đã thu hồi quyền quản trị của ${email}.` : `Đã cấp quyền quản trị cho ${email}.`)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi không xác định."
    console.error(`Lỗi: ${message}`)
    process.exitCode = 1
  }
}
