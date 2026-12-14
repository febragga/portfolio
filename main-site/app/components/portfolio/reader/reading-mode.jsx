'use client'

import PortfolioCover from '@/components/portfolio/cover/portfolio-cover'
import PortfolioToc from '@/components/portfolio/index/portfolio-toc'
import ChapterDivider from '@/components/portfolio/chapters/chapter-divider'
import EditorialBlockRenderer from '@/components/portfolio/editorial-layouts/editorial-block-renderer'
import PortfolioColophon from '@/components/portfolio/colophon/portfolio-colophon'

/**
 * Reading Mode — Primary continuous vertical editorial monograph.
 * Consumes `PortfolioDocument` directly and applies CSS `content-visibility: auto`
 * strictly to off-screen chapters (after the first chapter) to keep initial rendering
 * and scrolling fast even as the archive scales to dozens or hundreds of projects.
 */
export default function ReadingMode({
  document,
  canUseSpread,
  onStartReading,
  onOpenIndex,
  onSwitchToSpread,
  onNavigateAnchor,
  onInspectMedia,
  onPrint,
}) {
  return (
    <div className="pf-reading">
      <PortfolioCover
        document={document}
        canUseSpread={canUseSpread}
        onStartReading={onStartReading}
        onOpenIndex={onOpenIndex}
        onSwitchToSpread={onSwitchToSpread}
        onInspectMedia={onInspectMedia}
      />

      <PortfolioToc
        document={document}
        onNavigateAnchor={onNavigateAnchor}
      />

      {document.chapters.map((chapter, chapterIdx) => (
        <section
          key={chapter.id}
          className={`pf-chapter ${chapterIdx > 0 ? 'pf-chapter--deferred' : ''}`}
          aria-label={chapter.title}
        >
          <ChapterDivider
            chapter={chapter}
            onNavigateAnchor={onNavigateAnchor}
          />

          <div className="pf-chapter__projects">
            {chapter.projects.map((project) => (
              <article
                key={project.id}
                id={project.anchorId}
                className={`pf-project pf-project--${project.preset}`}
                data-pf-section={project.anchorId}
                data-pf-slug={project.slug}
                data-pf-chapter={chapter.label}
                data-pf-project-label={String(project.chapterProjectIndex).padStart(2, '0')}
                data-pf-project-title={project.title}
                aria-label={project.title}
              >
                {project.blocks.map((block) => (
                  <EditorialBlockRenderer
                    key={block.id}
                    block={block}
                    project={project}
                    onInspectMedia={onInspectMedia}
                  />
                ))}
              </article>
            ))}
          </div>
        </section>
      ))}

      <PortfolioColophon
        document={document}
        onReturnToCover={() => onNavigateAnchor('cover')}
        onPrint={onPrint}
      />
    </div>
  )
}
