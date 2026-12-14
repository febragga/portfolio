'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { localizePath } from '@/lib/i18n'
import { site } from '@/lib/site'
import { PUBLICATION_FONT_FILES } from '@/lib/portfolio'

/**
 * Pure Physical-MM Publication Page Renderer.
 * Used identically for:
 *   • Dedicated Print Route (`/portfolio/print`) — 1:1 physical mm pages, eager loading
 *   • Live Publication Preview inside Export Portfolio Studio (scaled cleanly via CSS)
 *
 * Never relies on scroll position, lazy loading, or `content-visibility: auto`.
 */
export function PublicationPageView({
  page,
  publication,
  qrDataUrl = null,
  isPreview = false,
}) {
  const { format, theme } = publication
  const { imageFrames, textFrames, qrFrame } = page.resolvedLayout
  const position = frame => ({
    left: frame.xMm / format.pageWidthMm * 100 + '%',
    top: frame.yMm / format.pageHeightMm * 100 + '%',
    width: frame.widthMm / format.pageWidthMm * 100 + '%',
    height: frame.heightMm / format.pageHeightMm * 100 + '%',
  })
  const toUrl = href => href === 'mailto:' ? 'mailto:' + site.email : new URL(href, site.url).href

  return (
    <article
      id={'pub-' + page.pageNumber}
      className={`pub-page pub-page--${page.kind} pub-page--${format.orientation} ${isPreview ? 'pub-page--preview' : ''}`}
      data-pub-page={page.pageNumber}
      data-pub-layout={page.layoutId}
      style={{
        '--pub-w': format.pageWidthMm + 'mm',
        '--pub-h': format.pageHeightMm + 'mm',
        background: theme.bg,
      }}
    >
      {imageFrames.map((frame, index) => (
        <img
          key={index}
          className="pub-plate__frame"
          src={frame.asset.encodedSrc || frame.asset.src}
          alt={frame.asset.alt || frame.asset.title}
          loading="eager"
          decoding="sync"
          style={{ ...position(frame), objectFit: frame.fit, background: frame.isMat ? theme.mat : undefined }}
        />
      ))}
      {textFrames.map((frame, index) => {
        const { fontRole, sizePt, trackingEm, lineHeight } = frame.typeToken
        const font = PUBLICATION_FONT_FILES[fontRole]
        const href = frame.href ? toUrl(frame.href) : frame.target && !isPreview ? '#pub-' + frame.target : undefined
        const Element = href ? 'a' : 'span'
        return (
          <Element
            key={index}
            href={href}
            data-slot={frame.slotId}
            className={frame.slotId === 'folio' ? 'pub-page__running-foot' : undefined}
            style={{
              ...position(frame),
              fontFamily: font.isMono ? 'PublicationMono' : 'PublicationSans',
              fontWeight: font.weight,
              fontSize: sizePt * 25.4 / 72 / format.pageWidthMm * 100 + 'cqw',
              letterSpacing: trackingEm + 'em',
              lineHeight,
              color: theme[frame.ink],
            }}
          >{frame.lines.join('\n')}</Element>
        )
      })}
      {qrFrame && qrDataUrl && (
        <img className="pub-qr" src={qrDataUrl} alt="Portfolio QR Code" style={position(qrFrame)} />
      )}
    </article>
  )
}

/**
 * Generates an inline QR code data URL for the edition's target portfolio URL.
 */
export function usePublicationQr(enabled, locale) {
  const [qrDataUrl, setQrDataUrl] = useState(null)

  useEffect(() => {
    if (!enabled) return undefined
    let cancelled = false
    const url = `${site.url}${localizePath(locale, '/portfolio')}`
    QRCode.toDataURL(url, {
      width: 240,
      margin: 1,
      color: { dark: '#141618', light: '#ffffff' },
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl)
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null)
      })
    return () => {
      cancelled = true
    }
  }, [enabled, locale])

  return enabled ? qrDataUrl : null
}
