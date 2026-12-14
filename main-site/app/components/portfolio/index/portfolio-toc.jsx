'use client'

import { useLocale } from '@/components/locale-provider'

/**
 * Editorial Table of Contents — Automatically generated from chapters and projects.
 * Works identically in Reading Mode (anchor scroll) and Spread Mode (direct spread jump).
 */
export default function PortfolioToc({
  document,
  onNavigateAnchor,
  isSpreadContext = false,
}) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const { tableOfContents, metadata } = document

  const handleLinkClick = (event, anchorId) => {
    event.preventDefault()
    onNavigateAnchor(anchorId)
  }

  return (
    <section
      id="index"
      className={`pf-toc ${isSpreadContext ? 'pf-toc--spread' : ''}`}
      data-pf-section="index"
      data-pf-label={p.toolbar.indexLabel}
      aria-labelledby="portfolio-toc-title"
    >
      <div className="pf-editorial-grid pf-toc__grid">
        <header className="pf-toc__header">
          <span className="technical-label technical-label--blue section-index">
            {p.tocEyebrow}
          </span>
          <h2 id="portfolio-toc-title" className="pf-toc__title">
            {p.tocTitle}
          </h2>
          <p className="pf-toc__subtitle">{p.tocSubtitle}</p>
          <div className="pf-toc__summary technical-label">
            <span>{metadata.chronologicalRange}</span>
            <span>·</span>
            <span>
              {String(metadata.totalChapters).padStart(2, '0')}{' '}
              {metadata.totalChapters === 1 ? p.tocChapterSingular : p.tocChaptersLabel}
            </span>
            <span>·</span>
            <span>
              {String(metadata.totalProjects).padStart(2, '0')}{' '}
              {metadata.totalProjects === 1 ? p.tocProjectSingular : p.tocProjectsLabel}
            </span>
          </div>
        </header>

        <nav className="pf-toc__chapters" aria-label={p.tocTitle}>
          <ol className="pf-toc__chapter-list" role="list">
            {tableOfContents.map((chapter) => (
              <li key={chapter.id} className="pf-toc__chapter">
                <div className="pf-toc__chapter-head">
                  <a
                    href={`#${chapter.anchorId}`}
                    className="pf-toc__chapter-link"
                    onClick={(event) => handleLinkClick(event, chapter.anchorId)}
                    aria-label={`${p.tocJumpToChapter} ${chapter.indexLabel} — ${chapter.title}`}
                  >
                    <span className="pf-toc__chapter-index technical-label technical-label--blue">
                      {chapter.indexLabel}
                    </span>
                    <span className="pf-toc__chapter-year">{chapter.title}</span>
                  </a>
                  <span className="pf-toc__chapter-count technical-label">
                    {String(chapter.projectCount).padStart(2, '0')}{' '}
                    {chapter.projectCount === 1 ? p.tocProjectSingular : p.tocProjectsLabel}
                  </span>
                </div>

                <ol className="pf-toc__project-list" role="list">
                  {chapter.projects.map((project, idx) => (
                    <li key={project.anchorId} className="pf-toc__project-item">
                      <a
                        href={`#${project.anchorId}`}
                        className="pf-toc__project-link"
                        onClick={(event) => handleLinkClick(event, project.anchorId)}
                        aria-label={`${p.tocJumpToProject} ${project.title}`}
                      >
                        <span className="pf-toc__project-ord technical-label">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="pf-toc__project-title">
                          {project.title}
                          {project.featured && (
                            <span className="pf-toc__featured-dot" aria-hidden="true" />
                          )}
                        </span>
                        <span className="pf-toc__project-meta technical-label">
                          {project.category || project.projectType}
                        </span>
                        <span className="pf-toc__project-code technical-label">
                          {project.folio ? `p.${project.folio}` : project.archiveCode}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  )
}
