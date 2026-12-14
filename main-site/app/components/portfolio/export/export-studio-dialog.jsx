'use client'

import { useMemo, useRef, useState } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { toast } from 'sonner'
import { useLocale } from '@/components/locale-provider'
import { LOCALES, LOCALE_META, localizePath } from '@/lib/i18n'
import { projects as sourceProjects } from '@/lib/projects'
import {
  applyExportPreset,
  buildPublicationDocument,
  createDefaultExportConfig,
  EXPORT_PRESETS,
  generatePortfolioPdfBytes,
  PUBLICATION_FORMATS,
  PUBLICATION_THEMES,
  QUALITY_PROFILES,
  serializeExportConfigToQuery,
} from '@/lib/portfolio'
import { PublicationPageView, usePublicationQr } from '@/components/portfolio/publication/publication-renderer'

const STORAGE_KEY = 'fb-portfolio-export-prefs'

function readSavedPrefs(fallbackLocale) {
  const defaults = createDefaultExportConfig(fallbackLocale)
  if (typeof window === 'undefined') return defaults
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaults
    return {
      ...defaults,
      ...parsed,
      presetId: EXPORT_PRESETS[parsed.presetId] ? parsed.presetId : defaults.presetId,
      format: PUBLICATION_FORMATS[parsed.format] ? parsed.format : defaults.format,
      theme: PUBLICATION_THEMES[parsed.theme] ? parsed.theme : defaults.theme,
      quality: QUALITY_PROFILES[parsed.quality] ? parsed.quality : defaults.quality,
      presentationLength: ['compact', 'standard', 'extended'].includes(parsed.presentationLength)
        ? parsed.presentationLength
        : defaults.presentationLength,
      contentMode: ['all', 'selected', 'chapters'].includes(parsed.contentMode)
        ? parsed.contentMode
        : defaults.contentMode,
      selectedProjectSlugs: Array.isArray(parsed.selectedProjectSlugs) ? parsed.selectedProjectSlugs : [],
      selectedYears: Array.isArray(parsed.selectedYears) ? parsed.selectedYears : [],
      locale: fallbackLocale,
    }
  } catch {
    return defaults
  }
}

/**
 * Export Portfolio Studio — Dedicated interactive studio for configuring,
 * previewing, printing, and downloading custom PDF editions of the Portfolio
 * without altering the public magazine curation.
 */
export default function ExportStudioDialog({ open, onOpenChange }) {
  const { locale, dictionary } = useLocale()
  const ex = dictionary.portfolio.exportStudio
  const closeButtonRef = useRef(null)

  const [config, setConfig] = useState(() => readSavedPrefs(locale))
  const [localeOverride, setLocaleOverride] = useState(null)
  const [previewPageIdx, setPreviewPageIdx] = useState(0)
  const [exportProgress, setExportProgress] = useState(null)
  const [lastActualSizeMb, setLastActualSizeMb] = useState(null)
  const abortControllerRef = useRef(null)

  const effectiveConfig = useMemo(
    () => ({ ...config, locale: localeOverride || locale }),
    [config, locale, localeOverride],
  )

  const updateConfig = (updater) => {
    setConfig((prev) => {
      const base = { ...prev, locale: localeOverride || locale }
      const next = typeof updater === 'function' ? updater(base) : { ...base, ...updater }
      if (next.locale && next.locale !== (localeOverride || locale)) {
        setLocaleOverride(next.locale)
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage errors in private browsing
      }
      return next
    })
    setPreviewPageIdx(0)
    setLastActualSizeMb(null)
  }

  const publication = useMemo(
    () => buildPublicationDocument({ config: effectiveConfig }),
    [effectiveConfig],
  )

  const qrDataUrl = usePublicationQr(effectiveConfig.includeQrCode, effectiveConfig.locale)
  const availableYears = useMemo(() => {
    const years = [...new Set(sourceProjects.map((p) => (Number.isInteger(Number(p.year)) ? Number(p.year) : 'archive')))]
    return years.sort((a, b) => {
      if (a === 'archive') return 1
      if (b === 'archive') return -1
      return b - a
    })
  }, [])

  const safePreviewIndex = Math.min(previewPageIdx, Math.max(0, publication.pages.length - 1))
  const activePreviewPage = publication.pages[safePreviewIndex] || null

  const toggleProjectSlug = (slug) => {
    updateConfig((prev) => {
      const set = new Set(prev.selectedProjectSlugs || [])
      if (set.has(slug)) set.delete(slug)
      else set.add(slug)
      return { ...prev, contentMode: 'selected', selectedProjectSlugs: [...set] }
    })
  }

  const toggleYear = (yr) => {
    updateConfig((prev) => {
      const set = new Set(prev.selectedYears || [])
      if (set.has(yr)) set.delete(yr)
      else set.add(yr)
      return { ...prev, contentMode: 'chapters', selectedYears: [...set] }
    })
  }

  const handleOpenPrintRoute = () => {
    const query = serializeExportConfigToQuery(effectiveConfig)
    const printUrl = localizePath(effectiveConfig.locale, `/portfolio/print?${query}`)
    const popup = window.open(printUrl, '_blank', 'noopener,noreferrer')
    if (!popup) {
      toast.info(ex.popupBlocked)
      window.location.assign(printUrl)
    }
  }

  const handleCancelExport = () => {
    abortControllerRef.current?.abort()
  }

  const handleDownloadPdf = async () => {
    if (exportProgress) return
    const controller = new AbortController()
    abortControllerRef.current = controller
    setExportProgress({ phase: 'initializing', current: 0, total: publication.pages.length })
    try {
      const result = await generatePortfolioPdfBytes(publication, {
        onProgress: (stage) => setExportProgress(stage),
        signal: controller.signal,
      })
      const actualMb = +(result.sizeBytes / (1024 * 1024)).toFixed(2)
      setLastActualSizeMb(actualMb)
      const blob = new Blob([result.bytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const anchor = window.document.createElement('a')
      anchor.href = url
      anchor.download = result.filename
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 4000)
      toast.success(ex.downloadSuccess, { description: `${result.filename} · ${actualMb} MB` })
    } catch (err) {
      if (err?.name === 'AbortError') {
        toast.info(ex.exportCancelled)
      } else {
        toast.error(ex.downloadError)
      }
    } finally {
      abortControllerRef.current = null
      setExportProgress(null)
    }
  }

  const stageLabel = () => {
    if (!exportProgress) return null
    if (exportProgress.phase === 'loading-assets') {
      return `${ex.stageLoadingAssets} (${exportProgress.current}/${exportProgress.total})`
    }
    if (exportProgress.phase === 'rendering-pages') {
      return `${ex.stageRenderingPages} (${exportProgress.current}/${exportProgress.total})`
    }
    if (exportProgress.phase === 'finalizing') return ex.stageFinalizing
    return ex.stageInitializing
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="pf-drawer-backdrop" />
        <Dialog.Popup
          className="pf-export-dialog"
          aria-label={ex.title}
          initialFocus={closeButtonRef}
        >
          <header className="pf-export__header">
            <div>
              <span className="technical-label technical-label--blue">
                {publication.filename}
              </span>
              <Dialog.Title className="pf-export__title">{ex.title}</Dialog.Title>
              <p className="pf-export__subtitle">{ex.subtitle}</p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              className="pf-drawer__close"
              onClick={() => onOpenChange(false)}
            >
              {dictionary.common.close} <span aria-hidden="true">×</span>
            </button>
          </header>

          <div className="pf-export__body">
            {/* Left column: Publication configuration */}
            <div className="pf-export__controls">
              <fieldset className="pf-export__group">
                <legend className="technical-label">{ex.presetsLabel}</legend>
                <div className="pf-export__chips">
                  {Object.keys(EXPORT_PRESETS).map((presetId) => (
                    <button
                      key={presetId}
                      type="button"
                      className="pf-export__chip technical-label"
                      aria-pressed={config.presetId === presetId}
                      onClick={() => updateConfig((prev) => applyExportPreset(presetId, prev, sourceProjects))}
                    >
                      {ex.presets[presetId]}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="pf-export__group">
                <legend className="technical-label">{ex.contentLabel}</legend>
                <div className="pf-export__chips">
                  {['all', 'selected', 'chapters'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className="pf-export__chip technical-label"
                      aria-pressed={config.contentMode === mode}
                      onClick={() => updateConfig({ contentMode: mode })}
                    >
                      {ex.contentModes[mode]}
                    </button>
                  ))}
                </div>

                {config.contentMode === 'selected' && (
                  <div className="pf-export__checklist">
                    {sourceProjects.map((proj) => {
                      const checked = (config.selectedProjectSlugs || []).includes(proj.slug)
                      return (
                        <label key={proj.slug} className="pf-export__check">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleProjectSlug(proj.slug)}
                          />
                          <span>{proj.title}</span>
                          <span className="technical-label">{proj.year}</span>
                        </label>
                      )
                    })}
                  </div>
                )}

                {config.contentMode === 'chapters' && (
                  <div className="pf-export__chips pf-export__chips--sub">
                    {availableYears.map((yr) => {
                      const active = (config.selectedYears || []).includes(yr)
                      return (
                        <button
                          key={String(yr)}
                          type="button"
                          className="pf-export__chip technical-label"
                          aria-pressed={active}
                          onClick={() => toggleYear(yr)}
                        >
                          {yr === 'archive' ? dictionary.portfolio.undatedChapterLabel : String(yr)}
                        </button>
                      )
                    })}
                  </div>
                )}
              </fieldset>

              <div className="pf-export__grid-2">
                <fieldset className="pf-export__group">
                  <legend className="technical-label">{ex.editionLabel}</legend>
                  <div className="pf-export__chips">
                    {['compact', 'standard', 'extended'].map((len) => (
                      <button
                        key={len}
                        type="button"
                        className="pf-export__chip technical-label"
                        aria-pressed={config.presentationLength === len}
                        onClick={() => updateConfig({ presentationLength: len })}
                      >
                        {ex.editions[len]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="pf-export__group">
                  <legend className="technical-label">{ex.languageLabel}</legend>
                  <div className="pf-export__chips">
                    {LOCALES.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        className="pf-export__chip technical-label"
                        aria-pressed={effectiveConfig.locale === loc}
                        onClick={() => {
                          setLocaleOverride(loc)
                          updateConfig({ locale: loc })
                        }}
                      >
                        {LOCALE_META[loc].code} · {LOCALE_META[loc].nativeName}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>

              {[
                ['coverStyle', ex.covers],
                ['chapterDividers', ex.dividers],
              ].map(([key, choices]) => (
                <fieldset key={key} className="pf-export__group">
                  <legend className="technical-label">{ex[key]}</legend>
                  <div className="pf-export__chips">
                    {Object.entries(choices).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className="pf-export__chip technical-label"
                        aria-pressed={config[key] === value}
                        onClick={() => updateConfig({ [key]: value })}
                      >{label}</button>
                    ))}
                  </div>
                </fieldset>
              ))}

              <fieldset className="pf-export__group">
                <legend className="technical-label">{ex.formatLabel}</legend>
                <div className="pf-export__chips">
                  {Object.values(PUBLICATION_FORMATS).map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      className="pf-export__chip technical-label"
                      aria-pressed={config.format === fmt.id}
                      onClick={() => updateConfig({ format: fmt.id })}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="pf-export__grid-2">
                <fieldset className="pf-export__group">
                  <legend className="technical-label">{ex.themeLabel}</legend>
                  <div className="pf-export__chips">
                    {Object.keys(PUBLICATION_THEMES).map((themeId) => (
                      <button
                        key={themeId}
                        type="button"
                        className="pf-export__chip technical-label"
                        aria-pressed={config.theme === themeId}
                        onClick={() => updateConfig({ theme: themeId })}
                      >
                        {ex.themes[themeId]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="pf-export__group">
                  <legend className="technical-label">{ex.qualityLabel}</legend>
                  <div className="pf-export__chips">
                    {Object.keys(QUALITY_PROFILES).map((qId) => (
                      <button
                        key={qId}
                        type="button"
                        className="pf-export__chip technical-label"
                        aria-pressed={config.quality === qId}
                        onClick={() => updateConfig({ quality: qId })}
                      >
                        {ex.qualities[qId]}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>

              <fieldset className="pf-export__group">
                <legend className="technical-label">{ex.elementsLabel}</legend>
                <div className="pf-export__toggles">
                  {Object.keys(ex.elements).map((key) => (
                    <label key={key} className="pf-export__toggle">
                      <input
                        type="checkbox"
                        checked={Boolean(config[key])}
                        onChange={(e) => updateConfig({ [key]: e.target.checked })}
                      />
                      <span>{ex.elements[key]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* Right column: Live Publication Preview reflecting exact paginated output */}
            <aside className="pf-export__preview" aria-label={ex.previewTitle}>
              <div className="pf-export__preview-head">
                <span className="technical-label technical-label--blue">{ex.previewTitle}</span>
                <span className="technical-label">
                  {publication.format.label} · {publication.metadata.totalProjects} {ex.projectsUnit} ·{' '}
                  {publication.metadata.totalPages} {ex.pagesUnit}
                </span>
              </div>

              <div
                className="pf-export__preview-stage"
                style={{
                  '--preview-ratio': `${publication.format.pageWidthMm} / ${publication.format.pageHeightMm}`,
                }}
              >
                {activePreviewPage && (
                  <PublicationPageView
                    page={activePreviewPage}
                    publication={publication}
                    qrDataUrl={qrDataUrl}
                    isPreview
                  />
                )}
              </div>

              <div className="pf-export__preview-nav">
                <button
                  type="button"
                  className="pf-toolbar__btn technical-label"
                  disabled={safePreviewIndex <= 0}
                  onClick={() => setPreviewPageIdx((i) => Math.max(0, i - 1))}
                >
                  ←
                </button>
                <span className="technical-label">
                  {String(safePreviewIndex + 1).padStart(2, '0')} / {String(publication.pages.length).padStart(2, '0')}
                  {activePreviewPage?.projectTitle ? ` · ${activePreviewPage.projectTitle}` : ''}
                </span>
                <button
                  type="button"
                  className="pf-toolbar__btn technical-label"
                  disabled={safePreviewIndex >= publication.pages.length - 1}
                  onClick={() => setPreviewPageIdx((i) => Math.min(publication.pages.length - 1, i + 1))}
                >
                  →
                </button>
              </div>

              {/* File Size Estimate + Resolution warnings summary */}
              <div className="pf-export__warnings">
                <div className="pf-export__size-row technical-label">
                  <span>
                    {lastActualSizeMb !== null
                      ? `${ex.actualSizeLabel}: ${lastActualSizeMb} MB`
                      : `${ex.estimateLabel}: ~${publication.sizeEstimate?.estimatedMb ?? '—'} MB`}
                  </span>
                  {publication.sizeEstimate?.exceedsTarget && (
                    <span className="pf-diagnostics__warn">
                      {ex.targetExceededNote} ({publication.sizeEstimate.targetSizeMb} MB)
                    </span>
                  )}
                </div>
                <span className="technical-label">
                  {ex.warningsLabel} ({publication.printWarnings.length})
                </span>
                {publication.printWarnings.length === 0 ? (
                  <p className="pf-export__warnings-ok">{ex.noWarnings}</p>
                ) : (
                  <ul className="pf-export__warning-list">
                    {publication.printWarnings.slice(0, 4).map((warn) => (
                      <li key={`${warn.projectSlug}-${warn.assetId}`}>
                        <strong>{warn.projectTitle}</strong> — {warn.assetTitle} ({warn.actualDimensions}, ~{warn.effectivePpi} PPI vs {warn.targetPpi} PPI)
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>
          </div>

          <footer className="pf-export__footer">
            <div className="pf-export__status technical-label" aria-live="polite">
              {stageLabel() || `${publication.filename} · ${publication.metadata.totalPages} ${ex.pagesUnit}`}
            </div>
            <div className="pf-export__actions">
              {exportProgress && (
                <button
                  type="button"
                  className="pf-action-btn"
                  onClick={handleCancelExport}
                >
                  {ex.cancelExport}
                </button>
              )}
              <button
                type="button"
                className="pf-action-btn"
                onClick={handleOpenPrintRoute}
                disabled={publication.metadata.totalProjects === 0 || Boolean(exportProgress)}
              >
                {ex.openPrintView} ↗
              </button>
              <button
                type="button"
                className="pf-action-btn pf-action-btn--primary"
                onClick={handleDownloadPdf}
                disabled={Boolean(exportProgress) || publication.metadata.totalProjects === 0}
              >
                {exportProgress ? ex.generating : ex.downloadPdf}
              </button>
            </div>
          </footer>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
