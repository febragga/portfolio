import { NextResponse } from 'next/server'
import { DEFAULT_LOCALE, isValidLocale, LOCALE_COOKIE } from './lib/i18n/config.js'

const NON_DEFAULT_LOCALES = new Set(['en', 'fr'])

export function proxy(request) {
  const { pathname, search } = request.nextUrl

  // Canonicalize explicit default locale (/pt or /pt/...) to unprefixed URLs
  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const stripped = pathname.slice(DEFAULT_LOCALE.length + 1) || '/'
    const targetUrl = new URL(`${stripped}${search}`, request.url)
    return NextResponse.redirect(targetUrl, 308)
  }

  // Explicit non-default locale in URL (/en, /fr) always wins (preserves shared links)
  const firstSegment = pathname.split('/')[1]
  if (isValidLocale(firstSegment)) {
    return NextResponse.next()
  }

  // On bare root "/", respect persisted language preference cookie if EN or FR
  if (pathname === '/') {
    const savedLocale = request.cookies.get(LOCALE_COOKIE)?.value
    if (savedLocale && NON_DEFAULT_LOCALES.has(savedLocale)) {
      const targetUrl = new URL(`/${savedLocale}${search}`, request.url)
      return NextResponse.redirect(targetUrl, 307)
    }
  }

  // Rewrite unprefixed paths internally to /pt/... while keeping browser URL clean
  const rewriteUrl = request.nextUrl.clone()
  rewriteUrl.pathname = pathname === '/' ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`
  return NextResponse.rewrite(rewriteUrl)
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|img|fonts|docs|database|favicon\\.ico|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|pdf|mp4|webm|css|js|map|json|xml|txt|woff2?|ttf|otf)$).*)',
  ],
}
