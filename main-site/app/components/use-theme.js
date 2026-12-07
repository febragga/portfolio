'use client'

import { useSyncExternalStore } from 'react'
import {
  applyThemePreference,
  hasSharedThemeDomain,
  readThemePreference,
  SHARED_THEME_COOKIE,
  SHARED_THEME_DOMAIN,
  SYSTEM_THEME_QUERY,
  THEME_COLORS,
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
} from '@/lib/theme'

const themeChangeEvent = 'portfolio-theme-change'
let volatilePreference

function subscribe(onChange) {
  const media = window.matchMedia(SYSTEM_THEME_QUERY)
  const refresh = () => {
    applyThemePreference(
      volatilePreference ?? readThemePreference(SHARED_THEME_DOMAIN, SHARED_THEME_COOKIE, THEME_STORAGE_KEY),
      THEME_COLORS,
      SYSTEM_THEME_QUERY,
    )
    onChange()
  }
  const onStorage = (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) refresh()
  }
  media.addEventListener('change', refresh)
  window.addEventListener('storage', onStorage)
  window.addEventListener('pageshow', refresh)
  window.addEventListener('focus', refresh)
  window.addEventListener(themeChangeEvent, onChange)
  return () => {
    media.removeEventListener('change', refresh)
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('pageshow', refresh)
    window.removeEventListener('focus', refresh)
    window.removeEventListener(themeChangeEvent, onChange)
  }
}

const getTheme = () => document.documentElement.dataset.theme || 'system'
const getServerTheme = () => 'system'
const getResolvedTheme = () => {
  const current = getTheme()
  return current === 'system'
    ? (window.matchMedia(SYSTEM_THEME_QUERY).matches ? 'dark' : 'light')
    : current
}

export const useThemePreference = () => useSyncExternalStore(subscribe, getTheme, getServerTheme)
export const useResolvedTheme = () => useSyncExternalStore(subscribe, getResolvedTheme, getServerTheme)

export function syncThemePreference() {
  if (typeof window === 'undefined') return
  const next = volatilePreference ?? readThemePreference(
    SHARED_THEME_DOMAIN,
    SHARED_THEME_COOKIE,
    THEME_STORAGE_KEY,
  )
  applyThemePreference(next, THEME_COLORS, SYSTEM_THEME_QUERY)
  window.dispatchEvent(new Event(themeChangeEvent))
}

export function setThemePreference(preference) {
  if (!THEME_OPTIONS.some(({ value }) => value === preference)) return

  if (hasSharedThemeDomain()) {
    try {
      document.cookie = `${SHARED_THEME_COOKIE}=${preference}; Domain=${SHARED_THEME_DOMAIN}; Path=/; Max-Age=31536000; Secure; SameSite=Lax`
    } catch { /* Local storage is also attempted. */ }
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch { /* The in-memory preference remains available. */ }

  const persisted = readThemePreference(SHARED_THEME_DOMAIN, SHARED_THEME_COOKIE, THEME_STORAGE_KEY)
  volatilePreference = persisted === preference ? undefined : preference
  applyThemePreference(preference, THEME_COLORS, SYSTEM_THEME_QUERY)
  window.dispatchEvent(new Event(themeChangeEvent))
}
