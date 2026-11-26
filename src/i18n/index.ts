import { createElement, Fragment, useCallback, useSyncExternalStore } from "react"
import type { ReactNode } from "react"
import vi from "./vi"
import en from "./en"

export type Lang = "vi" | "en"
export type MessageKey = keyof typeof vi
export type Params = Record<string, string | number>

const catalogs: Record<Lang, Record<string, string>> = { vi, en }
const STORAGE_KEY = "lang"
const listeners = new Set<() => void>()

function initialLang(): Lang {
  if (typeof window === "undefined") return "vi"
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang")
    if (fromUrl === "en" || fromUrl === "vi") return fromUrl
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === "en" || stored === "vi") return stored
  } catch {
    // Storage can be blocked; fall back to Vietnamese.
  }
  return "vi"
}

let current: Lang = initialLang()
if (typeof document !== "undefined") document.documentElement.lang = current

export function getLang(): Lang {
  return current
}

export function setLang(lang: Lang) {
  if (lang === current) return
  current = lang
  document.documentElement.lang = lang
  try {
    window.localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // Ignore: the choice just won't persist across visits.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Translate outside React (data helpers, formatters). Prefer `useT` in components. */
export function translate(key: MessageKey, params?: Params, lang: Lang = current): string {
  const template = catalogs[lang][key] ?? catalogs.vi[key] ?? key
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    name in params ? String(params[name]) : match,
  )
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => "vi" as Lang)
}

export function useT() {
  const lang = useLang()
  return useCallback((key: MessageKey, params?: Params) => translate(key, params, lang), [lang])
}

/**
 * Translate a message whose placeholders are React nodes, e.g. a count wrapped
 * in <strong>, so word order can differ between languages.
 */
export function useRichT() {
  const lang = useLang()
  return useCallback(
    (key: MessageKey, params: Record<string, ReactNode>): ReactNode => {
      const template = catalogs[lang][key] ?? catalogs.vi[key] ?? key
      return template.split(/(\{\w+\})/).map((part, index) => {
        const name = /^\{(\w+)\}$/.exec(part)?.[1]
        return createElement(Fragment, { key: index }, name && name in params ? params[name] : part)
      })
    },
    [lang],
  )
}

/** Pick the value for the active language from an inline `{ vi, en }` pair. */
export function pick<T>(lang: Lang, values: { vi: T; en: T }): T {
  return values[lang]
}
