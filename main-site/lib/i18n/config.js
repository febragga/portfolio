export const LOCALES = ['pt', 'en', 'fr']
export const DEFAULT_LOCALE = 'pt'

export const LOCALE_COOKIE = 'fb-locale'
export const LOCALE_STORAGE_KEY = 'portfolio-locale'

export const LOCALE_META = {
  pt: {
    code: 'PT',
    label: 'Português',
    nativeName: 'Português',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    hreflang: 'pt-BR',
    intlLocale: 'pt-BR',
  },
  en: {
    code: 'EN',
    label: 'English',
    nativeName: 'English',
    htmlLang: 'en',
    ogLocale: 'en_US',
    hreflang: 'en',
    intlLocale: 'en-US',
  },
  fr: {
    code: 'FR',
    label: 'Français',
    nativeName: 'Français',
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    hreflang: 'fr',
    intlLocale: 'fr-FR',
  },
}

export function isValidLocale(value) {
  return typeof value === 'string' && LOCALES.includes(value)
}

export function resolveLocale(value) {
  return isValidLocale(value) ? value : DEFAULT_LOCALE
}

export function getLocaleMeta(locale) {
  return LOCALE_META[resolveLocale(locale)]
}

/**
 * Strips any leading locale segment (/pt, /en, /fr) and returns a normalized
 * internal path starting with '/'.
 */
export function stripLocaleFromPathname(pathname = '/') {
  if (!pathname || pathname === '/') return '/'
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  const segments = normalized.split('/')
  const first = segments[1]
  if (isValidLocale(first)) {
    const rest = `/${segments.slice(2).join('/')}`
    return rest === '/' || rest === '' ? '/' : rest.replace(/\/+$/, '') || '/'
  }
  return normalized.length > 1 ? normalized.replace(/\/+$/, '') : '/'
}

/**
 * Builds the public URL path for a given locale and canonical internal path.
 * Portuguese (default) has no prefix; EN and FR use /en and /fr.
 */
export function localizePath(locale, path = '/') {
  const safeLocale = resolveLocale(locale)
  if (typeof path !== 'string' || !path) {
    return safeLocale === DEFAULT_LOCALE ? '/' : `/${safeLocale}`
  }

  // Keep external URLs, mailto, tel, and hash-only links untouched
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) {
    return path
  }

  const hashIndex = path.indexOf('#')
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : ''
  const withoutHash = hashIndex >= 0 ? path.slice(0, hashIndex) : path

  const queryIndex = withoutHash.indexOf('?')
  const search = queryIndex >= 0 ? withoutHash.slice(queryIndex) : ''
  const rawPathname = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash

  const cleanPath = stripLocaleFromPathname(rawPathname)

  if (safeLocale === DEFAULT_LOCALE) {
    return `${cleanPath}${search}${hash}`
  }

  const prefixed = cleanPath === '/' ? `/${safeLocale}` : `/${safeLocale}${cleanPath}`
  return `${prefixed}${search}${hash}`
}

export function buildLocaleSwitchUrl(targetLocale, currentPathname = '/', search = '', hash = '') {
  const cleanPath = stripLocaleFromPathname(currentPathname)
  const basePath = localizePath(targetLocale, cleanPath)
  const safeSearch = search ? (search.startsWith('?') ? search : `?${search}`) : ''
  const safeHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : ''
  return `${basePath}${safeSearch}${safeHash}`
}

export function persistLocalePreference(locale) {
  if (typeof document === 'undefined' || !isValidLocale(locale)) return
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
  } catch {
    // Cookies may be restricted in some environments.
  }
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // Storage may be unavailable.
  }
}
