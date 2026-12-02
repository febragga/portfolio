export const THEME_OPTIONS = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
  { value: 'system', label: 'Sistema' },
]

export const THEME_STORAGE_KEY = 'portfolio-theme'
export const SHARED_THEME_COOKIE = 'fb-theme'
export const SHARED_THEME_DOMAIN = 'fernandobragaportfolio.com.br'
export const THEME_COLORS = { light: '#f6f5f1', dark: '#0c0d0e' }
export const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)'

export function hasSharedThemeDomain() {
  const { hostname, protocol } = window.location
  return protocol === 'https:' && (
    hostname === SHARED_THEME_DOMAIN || hostname.endsWith('.' + SHARED_THEME_DOMAIN)
  )
}

/** @typedef {'light' | 'dark' | 'system'} ThemePreference */

/**
 * @param {string} domain
 * @param {string} cookieName
 * @param {string} storageKey
 * @returns {ThemePreference}
 */
export function readThemePreference(domain, cookieName, storageKey) {
  let shared
  let local
  const { hostname, protocol } = window.location
  if (protocol === 'https:' && (hostname === domain || hostname.endsWith('.' + domain))) {
    try {
      shared = document.cookie.split(';').map((entry) => entry.trim())
        .find((entry) => entry.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
    } catch { /* Cookies may be disabled. */ }
  }
  if (shared === 'light' || shared === 'dark' || shared === 'system') return shared
  try {
    local = window.localStorage.getItem(storageKey)
  } catch { /* Storage may be disabled. */ }
  return local === 'light' || local === 'dark' ? local : 'system'
}

/**
 * @param {ThemePreference} preference
 * @param {{ light: string, dark: string }} colors
 * @param {string} systemQuery
 */
export function applyThemePreference(preference, colors, systemQuery) {
  document.documentElement.dataset.theme = preference
  const resolved = preference === 'system'
    ? (window.matchMedia(systemQuery).matches ? 'dark' : 'light')
    : preference
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors[resolved])
}

export const themeInitScript = `try {
  (${applyThemePreference.toString()})(
    (${readThemePreference.toString()})(${JSON.stringify(SHARED_THEME_DOMAIN)}, ${JSON.stringify(SHARED_THEME_COOKIE)}, ${JSON.stringify(THEME_STORAGE_KEY)}),
    ${JSON.stringify(THEME_COLORS)},
    ${JSON.stringify(SYSTEM_THEME_QUERY)}
  );
} catch {}`
