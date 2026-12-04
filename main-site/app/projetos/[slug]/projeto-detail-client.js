'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import ProjectGallery from '@/components/projectgallery'
import ProjectMetadata from '@/components/project-metadata'
import EditorialSection from '@/components/editorial-section'
import {
  formatLabel,
  getProjectContextLayout,
  getProjectHeroMedia,
  getProjectYearLabel,
  isMeaningfulValue,
} from '@/lib/projects'

function PortfolioImage({ src, alt = '', quality, sizes, priority = false, style }) {
  return <Image src={src} alt={alt} fill preload={priority} quality={quality} sizes={sizes} style={style} />
}

const getEditorialType = (project) => {
  if (project.slug === 'objetos-3d') return 'object'
  if (['biblioteca-aml', 'escola', 'desenhos', 'escola-lele'].includes(project.slug)) return 'research'
  if (project.slug === 'projeto-da-paisagem') return 'computational'
  if (project.slug === 'terracota') return 'visualization'
  return 'architecture'
}

export default function ProjetoDetailClient({ project, previousProject, nextProject }) {
  const projectNumber = String(project.id).padStart(2, '0')
  const [atlasSection, setAtlasSection] = useState({ section: '01', label: 'Abertura' })
  const editorialType = getEditorialType(project)
  const heroMedia = getProjectHeroMedia(project)
  const contextLayout = getProjectContextLayout(project)
  const leadCopy = project.editorialLead || project.description
  const metadata = [
    ['Natureza', formatLabel(project.projectType)],
    ['Tipologia', formatLabel(project.category)],
    project.competition ? ['Concurso', project.competition] : null,
    ['Ano', getProjectYearLabel(project.year)],
    ['Local', project.location],
    ['Status', formatLabel(project.status)],
  ].filter(Boolean).filter(([, value]) => isMeaningfulValue(value) && value !== 'Sem localização')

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
  }, [project.slug])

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
      <header className="case-opening site-grid" data-atlas-section="01" data-atlas-label="Abertura">
        <div className="case-opening__top grid-12">
          <Link href="/projetos" className="case-back">
            <span aria-hidden="true">←</span> Arquivo de projetos
          </Link>
          <span className="case-coordinate technical-label">Projeto {projectNumber}</span>
        </div>

        <div className="case-opening__title grid-12">
          <div className="case-title-block">
            <span className="technical-label technical-label--blue">{formatLabel(project.projectType)}</span>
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
          <span>Imagem de abertura</span>
          <span>Arquivo PRJ—{projectNumber}</span>
        </figcaption>
      </figure>

      <div className="case-body site-grid">
        <EditorialSection
          className={`case-intro case-intro--${contextLayout} grid-12`}
          aria-labelledby="case-concept-title"
          data-atlas-section="02"
          data-atlas-label="Contexto"
        >
          <div className="case-intro__label">
            <h2 id="case-concept-title" className="technical-label section-index">02 · Contexto</h2>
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

      <nav className="case-pagination site-grid" aria-label="Navegação entre projetos">
        <div className="case-pagination__heading">
          <span className="technical-label section-index">Na coleção</span>
          <Link className="text-link" href="/projetos">Voltar ao arquivo</Link>
        </div>
        <div className="case-pagination__entries">
          {[
            [previousProject, 'Projeto anterior'],
            [nextProject, 'Próximo projeto'],
          ].map(([entry, label]) => entry && (
            <Link href={`/projetos/${entry.slug}`} className="case-pagination__item" key={entry.slug}>
              <div
                className="case-pagination__media"
                data-fit={entry.thumbnailFit || 'cover'}
                data-slug={entry.slug}
              >
                <PortfolioImage src={entry.thumbnail} quality={80} sizes="(max-width: 590px) 92vw, 44vw" />
              </div>
              <span className="technical-label">{label} · {String(entry.id).padStart(2, '0')}</span>
              <strong>{entry.title}</strong>
              <small className="technical-label">{formatLabel(entry.category)} · {getProjectYearLabel(entry.year)}</small>
            </Link>
          ))}
        </div>
      </nav>

      <section className="case-contact site-grid grid-12" aria-labelledby="case-contact-title" data-atlas-section="04" data-atlas-label="Contato">
        <span className="technical-label section-index">04 · Contato</span>
        <div>
          <h2 id="case-contact-title">Conversar sobre este trabalho.</h2>
          <a href="mailto:contato@fernandobragaportfolio.com.br" className="text-link">Enviar e-mail</a>
        </div>
      </section>
    </main>
  )
}
