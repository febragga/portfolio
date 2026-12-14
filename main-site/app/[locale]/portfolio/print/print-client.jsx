'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { getDictionary, localizePath } from '@/lib/i18n'
import { generatePortfolioPdfBytes } from '@/lib/portfolio'
import { PublicationPageView, usePublicationQr } from '@/components/portfolio/publication/publication-renderer'

/**
 * Dedicated Print & Publication Client Controller (`/portfolio/print`).
 *
 * Readiness Gate (Section 08.13):
 *   1. Waits for `document.fonts.ready`.
 *   2. Waits for EVERY `<img>` element inside the publication to finish loading and `decode()`.
 *   3. Only after verified readiness does it mark `data-publication-ready="true"`, unlock
 *      immediate printing, and (if `?autoprint=1`) invoke `window.print()`.
 *
 * Zero lazy loading, zero `content-visibility: auto`, exact dynamic `@page` mm dimensions.
 */
export default function PortfolioPrintClient({ publication, autoPrint = false }) {
  const { config, format, pages, metadata, filename } = publication
  const dict = getDictionary(config.locale)
  const ex = dict.portfolio.exportStudio
  const containerRef = useRef(null)
  const [readyState, setReadyState] = useState({ ready: false, decodedCount: 0, totalImages: 0 })
  const [downloading, setDownloading] = useState(false)
  const qrDataUrl = usePublicationQr(config.includeQrCode, config.locale)

  // Hide site chrome cleanly on print route
  useEffect(() => {
    const root = window.document.documentElement
    root.dataset.portfolioPrintRoute = 'true'
    return () => {
      delete root.dataset.portfolioPrintRoute
    }
  }, [])

  // Verifiable readiness gate: fonts + every image decoded
  useEffect(() => {
    let cancelled = false

    const verifyReadiness = async () => {
      try {
        if (window.document.fonts?.ready) {
          await window.document.fonts.ready
        }
      } catch {
        // Proceed if Font Loading API is unavailable
      }

      const imgs = [...(containerRef.current?.querySelectorAll('img') || [])]
      const totalImages = imgs.length
      let decoded = 0

      if (!cancelled) {
        setReadyState({ ready: false, decodedCount: 0, totalImages })
      }

      await Promise.all(
        imgs.map(async (img) => {
          try {
            if (!img.complete) {
              await new Promise((resolve) => {
                const done = () => resolve()
                img.addEventListener('load', done, { once: true })
                img.addEventListener('error', done, { once: true })
              })
            }
            if (typeof img.decode === 'function' && img.naturalWidth > 0) {
              await img.decode()
            }
          } catch {
            // Never stall print readiness on a single failed image decode
          } finally {
            decoded += 1
            if (!cancelled) {
              setReadyState({ ready: false, decodedCount: decoded, totalImages })
            }
          }
        }),
      )

      if (!cancelled) {
        setReadyState({ ready: true, decodedCount: totalImages, totalImages })
        if (autoPrint) {
          window.requestAnimationFrame(() => window.print())
        }
      }
    }

    const frame = window.requestAnimationFrame(() => {
      verifyReadiness()
    })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
    }
  }, [pages.length, autoPrint])

  const handleDownloadPdf = async () => {
    if (downloading) return
    setDownloading(true)
    try {
      const result = await generatePortfolioPdfBytes(publication)
      const blob = new Blob([result.bytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = window.document.createElement('a')
      link.href = url
      link.download = result.filename
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 4000)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <main
      id="conteudo"
      className="pub-print-route"
      data-publication-ready={readyState.ready ? 'true' : 'false'}
    >
      {/* Dynamic physical @page dimensions matching selected publication format */}
      <style>{`
        @page {
          size: ${format.pageWidthMm}mm ${format.pageHeightMm}mm;
          margin: 0;
        }
      `}</style>

      <header className="pub-print-bar" role="region" aria-label={ex.title}>
        <div className="pub-print-bar__info">
          <Link href={localizePath(config.locale, '/portfolio')} className="pf-action-btn">
            <span aria-hidden="true">←</span>
            <span>{ex.backToPortfolio}</span>
          </Link>
          <div className="pub-print-bar__meta technical-label">
            <strong>{filename}</strong>
            <span>
              {format.label} · {String(metadata.totalPages).padStart(2, '0')} {ex.pagesUnit} ·{' '}
              {readyState.ready
                ? ex.printReadyBanner
                : `${ex.printPreparingBanner} (${readyState.decodedCount}/${readyState.totalImages})`}
            </span>
          </div>
        </div>

        <div className="pub-print-bar__actions">
          <button
            type="button"
            className="pf-action-btn"
            onClick={handleDownloadPdf}
            disabled={downloading}
          >
            {downloading ? ex.generating : ex.downloadPdf}
          </button>
          <button
            type="button"
            className="pf-action-btn pf-action-btn--primary"
            onClick={() => window.print()}
            disabled={!readyState.ready}
          >
            {ex.printTriggerButton}
          </button>
        </div>
      </header>

      <div ref={containerRef} className="pub-print-stack">
        {pages.map((page) => (
          <PublicationPageView
            key={page.id}
            page={page}
            publication={publication}
            qrDataUrl={qrDataUrl}
          />
        ))}
      </div>
    </main>
  )
}
