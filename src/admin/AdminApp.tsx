import { useCallback, useEffect, useRef, useState } from "react"
import AdminLogin from "@/admin/AdminLogin"
import ConfirmDialog from "@/admin/components/ConfirmDialog"
import ToastProvider from "@/admin/components/Toast"
import { fetchNewEnquiryCount } from "@/admin/data/enquiries"
import EnquiriesScreen from "@/admin/screens/EnquiriesScreen"
import RegionsScreen from "@/admin/screens/RegionsScreen"
import TourEditorScreen from "@/admin/screens/TourEditorScreen"
import ToursScreen from "@/admin/screens/ToursScreen"
import { useAdminSession } from "@/admin/useAdminSession"

type AdminView = "tours" | "regions" | "enquiries" | "settings"

const navigationItems: { view: AdminView; label: string }[] = [
  { view: "tours", label: "Tour" },
  { view: "regions", label: "Khu vực & điểm đến" },
  { view: "enquiries", label: "Yêu cầu khách hàng" },
  { view: "settings", label: "Cài đặt" },
]

function viewFromPath(pathname: string): AdminView {
  const segment = pathname.replace(/\/+$/, "").split("/")[2]
  return navigationItems.find((item) => item.view === segment)?.view ?? "tours"
}

/** `/admin/tours/new` or `/admin/tours/<id>` opens the tour editor. */
function tourIdFromPath(pathname: string): string | null {
  const parts = pathname.replace(/\/+$/, "").split("/")
  return parts[2] === "tours" && parts[3] ? decodeURIComponent(parts[3]) : null
}

function Placeholder() {
  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1f7a3a]">Trang quản trị</p>
      <h1 className="mt-3 font-display text-2xl sm:text-3xl">Đang xây dựng</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#5b675f]">
        Khu vực này sẽ sớm có mặt.
      </p>
    </div>
  )
}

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
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const view = viewFromPath(pathname)
  const tourId = tourIdFromPath(pathname)
  const dirtyRef = useRef(false)
  const currentPathRef = useRef(window.location.pathname)
  const [pendingPath, setPendingPath] = useState<string | null>(null)
  const [newCount, setNewCount] = useState<number | null>(null)

  const goTo = useCallback((path: string, replace = false) => {
    if (window.location.pathname !== path) {
      if (replace) window.history.replaceState(null, "", path)
      else window.history.pushState(null, "", path)
    }
    currentPathRef.current = path
    setPathname(path)
  }, [])

  // Navigation that asks first when the open editor has unsaved changes.
  const navigatePath = useCallback(
    (path: string, options?: { replace?: boolean; force?: boolean }) => {
      if (dirtyRef.current && !options?.force) {
        setPendingPath(path)
        return
      }
      dirtyRef.current = false
      goTo(path, options?.replace)
    },
    [goTo],
  )

  useEffect(() => {
    const onPop = () => {
      const target = window.location.pathname
      if (dirtyRef.current) {
        // Undo the browser navigation and ask first.
        window.history.pushState(null, "", currentPathRef.current)
        setPendingPath(target)
        return
      }
      currentPathRef.current = target
      setPathname(target)
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  const navigate = useCallback((next: AdminView) => navigatePath(`/admin/${next}`), [navigatePath])
  const setEditorDirty = useCallback((dirty: boolean) => {
    dirtyRef.current = dirty
  }, [])

  useEffect(() => {
    if (status !== "admin") return
    if (window.location.pathname.replace(/\/+$/, "") === "/admin") {
      window.history.replaceState(null, "", "/admin/tours")
    }
    let active = true
    fetchNewEnquiryCount()
      .then((count) => {
        if (active) setNewCount(count)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [status])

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
    <ToastProvider>
    <div className="min-h-screen bg-[#f5fbf6] text-[#183024]">
      <header className="flex min-h-[76px] items-center justify-between gap-4 border-b border-[#d3e5d7] bg-white px-5 sm:px-8">
        <a
          className="font-display text-base text-[#183024]"
          href="/admin/tours"
          onClick={(event) => {
            event.preventDefault()
            navigate("tours")
          }}
        >
          CÔNG TY TNHH TM DU LỊCH SINH THÁI GIA LAI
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
              {navigationItems.map((item) => {
                const current = item.view === view
                return (
                  <li key={item.view}>
                    <a
                      aria-current={current ? "page" : undefined}
                      href={`/admin/${item.view}`}
                      onClick={(event) => {
                        event.preventDefault()
                        navigate(item.view)
                      }}
                      className={`flex items-center justify-between gap-2 border-l-2 px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1f7a3a] ${current ? "border-[#1f7a3a] bg-[#f0f9f3] text-[#15602b]" : "border-transparent text-[#566259] hover:bg-[#f7fbf8]"}`}
                    >
                      {item.label}
                      {item.view === "enquiries" && newCount ? (
                        <span
                          aria-label={`${newCount} yêu cầu mới`}
                          className="min-w-6 rounded-full bg-[#1d4ed8] px-2 py-0.5 text-center text-xs font-bold text-white"
                        >
                          {newCount}
                        </span>
                      ) : null}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
        </aside>
        <main className="min-w-0 p-5 sm:p-8 lg:p-10">
          {view === "tours" && tourId ? (
            <TourEditorScreen key={tourId} tourId={tourId} onNavigate={navigatePath} onDirtyChange={setEditorDirty} />
          ) : null}
          {view === "tours" && !tourId ? <ToursScreen onNavigate={navigatePath} /> : null}
          {view === "enquiries" ? <EnquiriesScreen onNewCount={setNewCount} /> : null}
          {view === "regions" ? <RegionsScreen /> : null}
          {view === "settings" ? <Placeholder /> : null}
        </main>
      </div>
      <ConfirmDialog
        open={pendingPath !== null}
        danger
        title="Rời khỏi trang mà chưa lưu?"
        message="Bạn có thay đổi chưa được lưu. Nếu rời đi, các thay đổi này sẽ bị mất."
        confirmLabel="Rời đi"
        cancelLabel="Ở lại"
        onCancel={() => setPendingPath(null)}
        onConfirm={() => {
          const target = pendingPath
          setPendingPath(null)
          if (target) navigatePath(target, { force: true })
        }}
      />
      {signOutError ? (
        <p className="fixed bottom-5 right-5 border-l-2 border-[#c2410c] bg-white px-4 py-3 text-sm text-[#7c2d12] shadow-card" role="alert">
          {signOutError}
        </p>
      ) : null}
    </div>
    </ToastProvider>
  )
}
