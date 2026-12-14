'use client'

import { useLocale } from '@/components/locale-provider'

/**
 * Layout I — Chapter Divider
 * Annual (or undated archive) chapter opener featuring monumental Swiss
 * typography, negative space, 1px hairline rules, project count, and manifest.
 */
export default function ChapterDivider({
  chapter,
  onNavigateAnchor,
  isSpreadContext = false,
}) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio

  const countLabel = chapter.projectCount === 1 ? p.tocProjectSingular : p.tocProjectsLabel

  return (
    <header
      id={chapter.anchorId}
      className={`pf-chapter-divider ${chapter.isUndated ? 'pf-chapter-divider--undated' : ''} ${isSpreadContext ? 'pf-chapter-divider--spread' : ''}`}
      data-pf-section={chapter.anchorId}
      data-pf-chapter={chapter.label}
      data-pf-label={`${p.chapterPrefix} ${chapter.indexLabel}`}
    >
      <div className="pf-editorial-grid pf-chapter-divider__grid">
        <div className="pf-chapter-divider__top">
          <span className="technical-label technical-label--blue section-index">
            {p.chapterPrefix} {chapter.indexLabel}
          </span>
          <span className="technical-label">
            {String(chapter.projectCount).padStart(2, '0')} {countLabel}
          </span>
        </div>

        <div className="pf-chapter-divider__numeral-col">
          <span className="pf-chapter-divider__ordinal" aria-hidden="true">
            {chapter.indexLabel}
          </span>
          <h2 className="pf-chapter-divider__year">
            {chapter.isUndated ? chapter.label : chapter.year}
          </h2>
          {chapter.isUndated && (
            <p className="pf-chapter-divider__note">{p.undatedChapterNote}</p>
          )}
        </div>

        <div className="pf-chapter-divider__manifest">
          <ol className="pf-chapter-divider__list" role="list">
            {chapter.projects.map((project, idx) => (
              <li key={project.anchorId}>
                <a
                  href={`#${project.anchorId}`}
                  className="pf-chapter-divider__link"
                  onClick={(event) => {
                    if (onNavigateAnchor) {
                      event.preventDefault()
                      onNavigateAnchor(project.anchorId)
                    }
                  }}
                >
                  <span className="technical-label pf-chapter-divider__proj-ord">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="pf-chapter-divider__proj-title">{project.title}</span>
                  <span className="technical-label pf-chapter-divider__proj-meta">
                    {project.category || project.projectType}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </header>
  )
}
