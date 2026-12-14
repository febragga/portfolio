'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { getDictionary, localizePath } from '@/lib/i18n'
import { generatePortfolioPdfBytes } from '@/lib/portfolio'
import { PublicationPageView, usePublicationQr } from '@/components/portfolio/publication/publication-renderer'

const PER_IMAGE_TIMEOUT_MS = 8000

/**
 * Dedicated Print & Publication Client Controller (`/portfolio/print` · PRINT-01).
 *
 * Verifiable Readiness Gate:
 *   1. Waits for `document.fonts.ready`.
 *   2. Waits for QR code generation (when `config.includeQrCode` is enabled).
 *   3. Waits for EVERY `<img>` element inside the publication to load & `decode()`
 *      with an explicit per-image timeout so a broken/stalled image never hangs forever.
 *   4. Waits 2 animation frames for CSS layout stabilization.
 *   5. Marks `data-publication-ready="true"`, reports any failed decodes with Retry option,
 *      and (if `?autoprint=1`) invokes `window.print()`.
 */
export default function PortfolioPrintClient({ publication, autoPrint = false }) {
  const { config, format, pages, metadata, filename } = publication
  const dict = getDictionary(config.locale)
  const ex = dict.portfolio.exportStudio
  const containerRef = useRef(null)
  const abortRef = useRef(null)
  const [verifyAttempt, setVerifyAttempt] = useState(0)
  const [readyState, setReadyState] = useState({
    ready: false,
    decodedCount: 0,
    failedCount: 0,
    totalImages: 0,
  })
  const [downloading, setDownloading] = useState(false)
  const qrDataUrl = usePublicationQr(config.includeQrCode, config.locale)
  const qrSettled = !config.includeQrCode || Boolean(qrDataUrl)

  useEffect(() => {
    const root = window.document.documentElement
    root.dataset.portfolioPrintRoute = 'true'
    return () => {
      delete root.dataset.portfolioPrintRoute
    }
  }, [])

  useEffect(() => {
    if (!qrSettled) return undefined
    let cancelled = false

    const verifyReadiness = async () => {
      try {
        if (window.document.fonts?.ready) {
          await Promise.race([
            window.document.fonts.ready,
            new Promise((resolve) => window.setTimeout(resolve, 4000)),
          ])
        }
      } catch {
        // Continue safely if Font Loading API is unavailable
      }

      const imgs = [...(containerRef.current?.querySelectorAll('img') || [])]
      const totalImages = imgs.length
      let decoded = 0
      let failed = 0

      if (!cancelled) {
        setReadyState({ ready: false, decodedCount: 0, failedCount: 0, totalImages })
      }

      await Promise.all(
        imgs.map(async (img) => {
          let ok = false
          try {
            if (!img.complete) {
              await new Promise((resolve) => {
                const timer = window.setTimeout(resolve, PER_IMAGE_TIMEOUT_MS)
                const done = () => {
                  window.clearTimeout(timer)
                  resolve()
                }
                img.addEventListener('load', done, { once: true })
                img.addEventListener('error', done, { once: true })
              })
            }
            if (img.naturalWidth > 0) {
              if (typeof img.decode === 'function') {
                await Promise.race([
                  img.decode(),
                  new Promise((resolve) => window.setTimeout(resolve, 3000)),
                ])
              }
              ok = true
            }
          } catch {
            ok = false
          } finally {
            decoded += 1
            if (!ok) failed += 1
            if (!cancelled) {
              setReadyState({ ready: false, decodedCount: decoded, failedCount: failed, totalImages })
            }
          }
        }),
      )

      // Allow 2 layout frames to stabilize before printing
      await new Promise((resolve) => {
        window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))
      })

      if (!cancelled) {
        setReadyState({ ready: true, decodedCount: totalImages, failedCount: failed, totalImages })
        if (autoPrint) {
          window.print()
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
  }, [pages.length, autoPrint, qrSettled, verifyAttempt])

  const handleDownloadPdf = async () => {
    if (downloading) return
    const controller = new AbortController()
    abortRef.current = controller
    setDownloading(true)
    try {
      const result = await generatePortfolioPdfBytes(publication, { signal: controller.signal })
      const blob = new Blob([result.bytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = window.document.createElement('a')
      link.href = url
      link.download = result.filename
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 4000)
    } catch {
      // Ignore cancellation or transient error safely
    } finally {
      abortRef.current = null
      setDownloading(false)
    }
  }

  return (
    <main
      id="conteudo"
      className="pub-print-route"
      data-publication-ready={readyState.ready ? 'true' : 'false'}
      data-publication-failed-images={readyState.failedCount}
    >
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
                ? (readyState.failedCount > 0
                  ? `${ex.printReadyBanner} (${readyState.failedCount} ${ex.printPartialAssets})`
                  : ex.printReadyBanner)
                : `${ex.printPreparingBanner} (${readyState.decodedCount}/${readyState.totalImages})`}
            </span>
          </div>
        </div>

        <div className="pub-print-bar__actions">
          {readyState.failedCount > 0 && (
            <button
              type="button"
              className="pf-action-btn"
              onClick={() => setVerifyAttempt((n) => n + 1)}
            >
              {ex.retryReadiness}
            </button>
          )}
          {downloading && (
            <button
              type="button"
              className="pf-action-btn"
              onClick={() => abortRef.current?.abort()}
            >
              {ex.cancelExport}
            </button>
          )}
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
