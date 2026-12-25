import { useCallback, useEffect, useState } from "react"
import type { Session, User } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"

export type AdminSessionStatus = "loading" | "signed-out" | "not-admin" | "admin"

type AdminSessionState = {
  status: AdminSessionStatus
  user: User | null
}

function stateFromSession(session: Session | null): AdminSessionState {
  const user = session?.user ?? null
  if (!user) return { status: "signed-out", user: null }

  return {
    status: user.app_metadata?.role === "admin" ? "admin" : "not-admin",
    user,
  }
}

export function useAdminSession() {
  const [state, setState] = useState<AdminSessionState>({
    status: "loading",
    user: null,
  })

  useEffect(() => {
    let active = true
    if (!supabase) {
      setState({ status: "signed-out", user: null })
      return () => {
        active = false
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setState(stateFromSession(session))
    })

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      setState(error ? { status: "signed-out", user: null } : stateFromSession(data.session))
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error("Supabase chưa được cấu hình.")
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }, [])

  return { ...state, signIn, signOut }
}
