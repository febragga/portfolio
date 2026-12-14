'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import ProjectGallery from '@/components/projectgallery'
import ProjectMetadata from '@/components/project-metadata'
import EditorialSection from '@/components/editorial-section'
import { useLocale } from '@/components/locale-provider'
import { localizePath } from '@/lib/i18n'
import { site } from '@/lib/site'
import {
  formatTaxonomyLabel,
  getProjectContextLayout,
  getProjectHeroMedia,
  getProjectYearLabel,
  isMeaningfulValue,
} from '@/lib/projects'
import { resolveRenderableImageSource } from '@/lib/portfolio/assets/asset-resolver'

function PortfolioImage({ src, alt = '', quality, sizes, priority = false, style }) {
  const resolved = resolveRenderableImageSource(src)
  return (
    <Image
      src={resolved.src}
      alt={alt}
      fill
      unoptimized={resolved.unoptimized}
      preload={priority}
      quality={quality}
      sizes={sizes}
      style={style}
    />
  )
}

const getEditorialType = (project) => {
  if (project.slug === 'objetos-3d') return 'object'
  if (['biblioteca-aml', 'escola', 'desenhos', 'escola-lele'].includes(project.slug)) return 'research'
  if (project.slug === 'projeto-da-paisagem') return 'computational'
  if (project.slug === 'terracota') return 'visualization'
  return 'architecture'
}

export default function ProjetoDetailClient({ project, previousProject, nextProject }) {
  const { locale, dictionary } = useLocale()
  const p = dictionary.projectDetail
  const projectNumber = String(project.id).padStart(2, '0')
  const [atlasSection, setAtlasSection] = useState({ section: '01', label: p.openingSection })
  const editorialType = getEditorialType(project)
  const heroMedia = getProjectHeroMedia(project)
  const contextLayout = getProjectContextLayout(project)
  const leadCopy = project.editorialLead || project.description
  const locationDisplay = isMeaningfulValue(project.location)
    ? formatTaxonomyLabel('location', project.location, locale)
    : null

  const metadata = [
    [p.metadataLabels.projectType, formatTaxonomyLabel('projectType', project.projectType, locale)],
    [p.metadataLabels.category, formatTaxonomyLabel('category', project.category, locale)],
    project.competition ? [p.metadataLabels.competition, project.competition] : null,
    [p.metadataLabels.year, getProjectYearLabel(project.year, locale)],
    locationDisplay ? [p.metadataLabels.location, locationDisplay] : null,
    [p.metadataLabels.status, formatTaxonomyLabel('status', project.status, locale)],
  ].filter(Boolean).filter(([, value]) => isMeaningfulValue(value))

  useEffect(() => {
    const sections = [...document.querySelectorAll('[data-atlas-section]')]
    if (!sections.length) return undefined

    let rafId = null
    const computeActiveSection = () => {
      rafId = null
      const headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 68
      const readingLine = headerHeight + Math.min(window.innerHeight * 0.24, 220)
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48

      let active = sections[0]
      if (nearBottom) {
        active = sections[sections.length - 1]
      } else {
        for (const section of sections) {
          const rect = section.getBoundingClientRect()
          if (rect.top <= readingLine) {
            active = section
          }
        }
      }

      const nextSection = active.dataset.atlasSection
      const nextLabel = active.dataset.atlasLabel
      setAtlasSection((prev) => (
        prev.section === nextSection && prev.label === nextLabel
          ? prev
          : { section: nextSection, label: nextLabel }
      ))
    }

    const scheduleUpdate = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(computeActiveSection)
    }

    scheduleUpdate()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })
    window.addEventListener('hashchange', scheduleUpdate)

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.removeEventListener('hashchange', scheduleUpdate)
    }
  }, [project.slug, locale])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      window.dispatchEvent(new CustomEvent('atlas-section-change', {
        detail: { project: projectNumber, ...atlasSection },
      }))
    })
    return () => window.cancelAnimationFrame(frame)
  }, [atlasSection, projectNumber])

  return (
    <main id="conteudo" className={`case-study case-study--${editorialType}`} data-atlas-project={projectNumber}>
      <header className="case-opening site-grid" data-atlas-section="01" data-atlas-label={p.openingSection}>
        <div className="case-opening__top grid-12">
          <Link href={localizePath(locale, '/projetos')} className="case-back">
            <span aria-hidden="true">←</span> {p.backToArchive}
          </Link>
          <span className="case-coordinate technical-label">{p.projectPrefix} {projectNumber}</span>
        </div>

        <div className="case-opening__title grid-12">
          <div className="case-title-block">
            <span className="technical-label technical-label--blue">
              {formatTaxonomyLabel('projectType', project.projectType, locale)}
            </span>
            <h1>{project.title}</h1>
          </div>
          <ProjectMetadata items={metadata} />
        </div>
      </header>

      <figure
        className={`case-hero case-hero--${heroMedia.kind}`}
        style={{
          '--hero-aspect': heroMedia.aspectRatio,
          '--hero-ratio': String(heroMedia.ratio),
        }}
      >
        <div
          className="case-hero__media"
          data-fit={heroMedia.fit}
          data-surface={heroMedia.surface}
          data-kind={heroMedia.kind}
        >
          <PortfolioImage
            src={project.image}
            alt={project.title}
            quality={90}
            sizes="(max-width: 820px) 100vw, (min-width: 1920px) 1800px, 92vw"
            priority
            style={{ objectPosition: heroMedia.focalPoint }}
          />
        </div>
        <figcaption className="site-grid technical-label">
          <span>{p.openingImageCaption}</span>
          <span>{p.archiveCodePrefix}{projectNumber}</span>
        </figcaption>
      </figure>

      <div className="case-body site-grid">
        <EditorialSection
          className={`case-intro case-intro--${contextLayout} grid-12`}
          aria-labelledby="case-concept-title"
          data-atlas-section="02"
          data-atlas-label={p.contextSection}
        >
          <div className="case-intro__label">
            <h2 id="case-concept-title" className="technical-label section-index">{p.contextEyebrow}</h2>
          </div>
          <div className="case-intro__lead">
            <p>{leadCopy}</p>
          </div>
          <div className="case-intro__text">
            <p>{project.content}</p>
          </div>
        </EditorialSection>

        <ProjectGallery
          gallery={project.gallery}
          projectNumber={projectNumber}
          initialIndex={project.slug === 'objetos-3d' ? 1 : 0}
        />
      </div>

      <nav className="case-pagination site-grid" aria-label={p.paginationAria}>
        <div className="case-pagination__heading">
          <span className="technical-label section-index">{p.inCollection}</span>
          <Link className="text-link" href={localizePath(locale, '/projetos')}>{p.backToArchiveLink}</Link>
        </div>
        <div className="case-pagination__entries">
          {[
            [previousProject, p.previousProject],
            [nextProject, p.nextProject],
          ].map(([entry, label]) => entry && (
            <Link href={localizePath(locale, `/projetos/${entry.slug}`)} className="case-pagination__item" key={entry.slug}>
              <div
                className="case-pagination__media"
                data-fit={entry.thumbnailFit || 'cover'}
                data-slug={entry.slug}
              >
                <PortfolioImage src={entry.thumbnail} quality={80} sizes="(max-width: 590px) 92vw, 44vw" />
              </div>
              <span className="technical-label">{label} · {String(entry.id).padStart(2, '0')}</span>
              <strong>{entry.title}</strong>
              <small className="technical-label">
                {formatTaxonomyLabel('category', entry.category, locale)} · {getProjectYearLabel(entry.year, locale)}
              </small>
            </Link>
          ))}
        </div>
      </nav>

      <section className="case-contact site-grid grid-12" aria-labelledby="case-contact-title" data-atlas-section="04" data-atlas-label={p.contactSection}>
        <span className="technical-label section-index">{p.contactEyebrow}</span>
        <div>
          <h2 id="case-contact-title">{p.contactHeading}</h2>
          <a href={`mailto:${site.email}`} className="text-link">{p.sendEmailCta}</a>
        </div>
      </section>
    </main>
  )
}
