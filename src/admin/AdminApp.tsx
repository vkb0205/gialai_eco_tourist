import { useEffect, useState } from "react"
import AdminLogin from "@/admin/AdminLogin"
import { useAdminSession } from "@/admin/useAdminSession"

const navigationItems = [
  "Tour",
  "Khu vực & điểm đến",
  "Yêu cầu khách hàng",
  "Cài đặt",
]

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5fbf6] text-sm text-[#566259]">
      <div className="flex items-center gap-3" role="status" aria-live="polite">
        <span className="size-5 animate-spin rounded-full border-2 border-[#c9d8cc] border-t-[#1f7a3a]" />
        Đang tải…
      </div>
    </main>
  )
}

export default function AdminApp() {
  const { status, user, signIn, signOut } = useAdminSession()
  const [signOutError, setSignOutError] = useState("")

  useEffect(() => {
    const existing = document.querySelector('meta[name="robots"]')
    const previousContent = existing?.getAttribute("content")
    const robots = existing ?? document.createElement("meta")
    robots.setAttribute("name", "robots")
    robots.setAttribute("content", "noindex")
    if (!existing) document.head.appendChild(robots)

    return () => {
      if (previousContent === null || previousContent === undefined) {
        robots.remove()
      } else {
        robots.setAttribute("content", previousContent)
      }
    }
  }, [])

  async function handleSignOut() {
    setSignOutError("")
    try {
      await signOut()
    } catch {
      setSignOutError("Không thể đăng xuất. Vui lòng thử lại.")
    }
  }

  if (status === "loading") return <LoadingScreen />
  if (status === "signed-out") return <AdminLogin signIn={signIn} />

  if (status === "not-admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5fbf6] px-5 py-12 text-[#183024]">
        <section className="w-full max-w-[480px] rounded-[2px] border border-[#d3e5d7] bg-white p-8 text-center shadow-[0_12px_40px_rgb(24_48_36_/_8%)]">
          <h1 className="font-display text-xl">Tài khoản này không có quyền quản trị</h1>
          <p className="mt-3 text-sm leading-6 text-[#5b675f]">Vui lòng đăng nhập bằng tài khoản quản trị.</p>
          {signOutError ? <p className="mt-4 text-sm text-[#9a3412]" role="alert">{signOutError}</p> : null}
          <button
            className="mt-7 min-h-11 rounded-[2px] bg-[#1f7a3a] px-5 text-sm font-bold text-white transition hover:bg-[#15602b]"
            onClick={() => void handleSignOut()}
            type="button"
          >
            Đăng xuất
          </button>
        </section>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5fbf6] text-[#183024]">
      <header className="flex min-h-[76px] items-center justify-between gap-4 border-b border-[#d3e5d7] bg-white px-5 sm:px-8">
        <a className="font-display text-base text-[#183024]" href="/admin">
          Gia Lai Eco Tourist
        </a>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden text-[#5b675f] sm:inline">{user?.email}</span>
          <button
            className="min-h-10 rounded-[2px] border border-[#c9d8cc] px-3 font-semibold text-[#183024] transition hover:border-[#1f7a3a] hover:text-[#15602b]"
            onClick={() => void handleSignOut()}
            type="button"
          >
            Đăng xuất
          </button>
        </div>
      </header>
      <div className="grid min-h-[calc(100vh-76px)] md:grid-cols-[248px_1fr]">
        <aside className="border-b border-[#d3e5d7] bg-white p-4 md:border-b-0 md:border-r md:p-6">
          <nav aria-label="Điều hướng quản trị">
            <ul className="grid gap-1 sm:grid-cols-2 md:grid-cols-1">
              {navigationItems.map((item, index) => (
                <li key={item}>
                  <span
                    aria-current={index === 0 ? "page" : undefined}
                    className={`block border-l-2 px-3 py-3 text-sm font-semibold ${index === 0 ? "border-[#1f7a3a] bg-[#f0f9f3] text-[#15602b]" : "border-transparent text-[#566259]"}`}
                  >
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <main className="p-5 sm:p-8 lg:p-12">
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1f7a3a]">Trang quản trị</p>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl">Đang xây dựng</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#5b675f]">
              Khu vực quản lý nội dung và yêu cầu khách hàng sẽ sớm có mặt.
            </p>
          </div>
        </main>
      </div>
      {signOutError ? (
        <p className="fixed bottom-5 right-5 border-l-2 border-[#c2410c] bg-white px-4 py-3 text-sm text-[#7c2d12] shadow-card" role="alert">
          {signOutError}
        </p>
      ) : null}
    </div>
  )
}
