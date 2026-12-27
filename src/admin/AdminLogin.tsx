import { useState } from "react"
import type { FormEvent } from "react"

type AdminLoginProps = {
  signIn(email: string, password: string): Promise<void>
}

export default function AdminLogin({ signIn }: AdminLoginProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
    } catch {
      setError("Không thể đăng nhập. Vui lòng kiểm tra email và mật khẩu.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5fbf6] px-5 py-12 text-[#183024]">
      <section className="w-full max-w-[440px] rounded-[2px] border border-[#d3e5d7] bg-white p-8 shadow-[0_12px_40px_rgb(24_48_36_/_8%)] sm:p-10">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#1f7a3a]">
          CÔNG TY TNHH TM DU LỊCH SINH THÁI GIA LAI
        </p>
        <h1 className="font-display text-2xl">Đăng nhập quản trị</h1>
        <p className="mt-3 text-sm leading-6 text-[#5b675f]">
          Đăng nhập bằng tài khoản nhân viên của bạn.
        </p>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit} aria-busy={submitting}>
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold text-[#183024]">
              Email
            </label>
            <input
              autoComplete="username"
              className="min-h-12 w-full rounded-[2px] border border-[#c9d8cc] bg-white px-3 text-sm outline-none transition focus:border-[#15602b] focus:ring-2 focus:ring-[#1f7a3a]/15"
              id="admin-email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold text-[#183024]">
              Mật khẩu
            </label>
            <input
              autoComplete="current-password"
              className="min-h-12 w-full rounded-[2px] border border-[#c9d8cc] bg-white px-3 text-sm outline-none transition focus:border-[#15602b] focus:ring-2 focus:ring-[#1f7a3a]/15"
              id="admin-password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>

          {error ? (
            <p className="border-l-2 border-[#c2410c] bg-[#fff4d6] px-3 py-2 text-sm text-[#7c2d12]" role="alert">
              {error}
            </p>
          ) : null}

          <button
            className="min-h-12 w-full rounded-[2px] bg-[#1f7a3a] px-5 text-sm font-bold text-white transition hover:bg-[#15602b] disabled:cursor-wait disabled:opacity-65"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
      </section>
    </main>
  )
}
