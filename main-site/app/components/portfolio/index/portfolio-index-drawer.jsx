'use client'

import { useRef } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { useLocale } from '@/components/locale-provider'

/**
 * Accessible side-sheet Table of Contents Drawer built on Base UI Dialog.
 * Allows instant navigation to Cover, Chapters, Projects, or Colophon from anywhere.
 */
export default function PortfolioIndexDrawer({
  open,
  onOpenChange,
  document,
  activeAnchor,
  onNavigateAnchor,
}) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const closeButtonRef = useRef(null)

  const jump = (anchorId) => {
    onOpenChange(false)
    onNavigateAnchor(anchorId)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="pf-drawer-backdrop" />
        <Dialog.Popup
          className="pf-drawer"
          aria-label={p.tocDrawerTitle}
          initialFocus={closeButtonRef}
        >
          <header className="pf-drawer__header">
            <div>
              <span className="technical-label technical-label--blue">
                {document.metadata.editionLabel} · {document.metadata.chronologicalRange}
              </span>
              <Dialog.Title className="pf-drawer__title">{p.tocDrawerTitle}</Dialog.Title>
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

          <p className="pf-drawer__subtitle">{p.tocDrawerSubtitle}</p>

          <nav className="pf-drawer__body" aria-label={p.tocDrawerTitle}>
            <div className="pf-drawer__quick">
              <button
                type="button"
                className="pf-drawer__quick-btn technical-label"
                aria-current={activeAnchor === 'cover' ? 'true' : undefined}
                onClick={() => jump('cover')}
              >
                00 · {p.toolbar.coverLabel}
              </button>
              <button
                type="button"
                className="pf-drawer__quick-btn technical-label"
                aria-current={activeAnchor === 'colophon' ? 'true' : undefined}
                onClick={() => jump('colophon')}
              >
                Ω · {p.toolbar.colophonLabel}
              </button>
            </div>

            <ol className="pf-drawer__chapters" role="list">
              {document.tableOfContents.map((chapter) => (
                <li key={chapter.id} className="pf-drawer__chapter">
                  <button
                    type="button"
                    className="pf-drawer__chapter-btn"
                    aria-current={activeAnchor === chapter.anchorId ? 'true' : undefined}
                    onClick={() => jump(chapter.anchorId)}
                  >
                    <span className="technical-label technical-label--blue">{chapter.indexLabel}</span>
                    <span className="pf-drawer__chapter-title">{chapter.title}</span>
                    <span className="technical-label">
                      {String(chapter.projectCount).padStart(2, '0')}
                    </span>
                  </button>

                  <ol className="pf-drawer__projects" role="list">
                    {chapter.projects.map((project, idx) => (
                      <li key={project.anchorId}>
                        <button
                          type="button"
                          className="pf-drawer__project-btn"
                          aria-current={activeAnchor === project.anchorId ? 'true' : undefined}
                          onClick={() => jump(project.anchorId)}
                        >
                          <span className="technical-label pf-drawer__project-ord">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="pf-drawer__project-name">{project.title}</span>
                          <span className="technical-label pf-drawer__project-cat">
                            {project.category || project.projectType}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          </nav>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
