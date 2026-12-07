'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import BuiltInMark from '@/components/built-in-mark'
import BuiltInGallery from '@/components/built-in-gallery'
import ProjectMetadata from '@/components/project-metadata'
import EditorialSection from '@/components/editorial-section'
import { useLocale } from '@/components/locale-provider'
import { getBuiltInMetadataItems } from '@/lib/built-ins'
import { localizePath } from '@/lib/i18n'
import { site } from '@/lib/site'

export default function BuiltInDetailClient({ tool }) {
  const { locale, dictionary } = useLocale()
  const b = dictionary.builtIns
  const [atlasSection, setAtlasSection] = useState({
    section: '01',
    label: dictionary.header.openingSectionLabel,
  })
  const [galleryIndex, setGalleryIndex] = useState(0)
  const metadataItems = getBuiltInMetadataItems(tool, locale)

  const spotlightEyebrow = tool.spotlight?.eyebrowLabel
    ? `03 · ${tool.spotlight.eyebrowLabel}`
    : b.detailFabricationEyebrow
  const spotlightSectionLabel = tool.spotlight?.sectionLabel || b.fabricationSectionLabel
  const spotlightTitle = tool.spotlight?.title || b.fabricationTitle
  const spotlightText = tool.spotlight?.detailText || b.detailFabricationText

  const spotlightItems = (tool.spotlightIds || [])
    .map((id) => ({
      item: tool.gallery.find((entry) => entry.id === id),
      index: tool.gallery.findIndex((entry) => entry.id === id),
    }))
    .filter((entry) => Boolean(entry.item))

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
          if (section.getBoundingClientRect().top <= readingLine) {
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
  }, [tool.slug, locale])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      window.dispatchEvent(
        new CustomEvent('atlas-section-change', {
          detail: { project: tool.index, ...atlasSection },
        }),
      )
    })
    return () => window.cancelAnimationFrame(frame)
  }, [atlasSection, tool.index])

  const inspectInGallery = (index) => {
    setGalleryIndex(index)
    const target = document.getElementById('galeria-funcionalidades')
    target?.scrollIntoView({ block: 'start' })
  }

  return (
    <main id="conteudo" className="builtin-detail" data-atlas-project={tool.index}>
      <header className="case-opening site-grid" data-atlas-section="01" data-atlas-label={dictionary.header.openingSectionLabel}>
        <div className="case-opening__top grid-12">
          <Link href={localizePath(locale, '/built-ins')} className="case-back">
            <span aria-hidden="true">←</span> {b.detailBackLabel}
          </Link>
          <span className="case-coordinate technical-label">
            BLT—{tool.index} · {b.detailBadgeSuffix}
          </span>
        </div>

        <div className="case-opening__title grid-12">
          <div className="case-title-block">
            <span className="technical-label technical-label--blue">
              {tool.fullName || tool.category}
            </span>
            <div className="builtin-detail__title-row">
              <span className="builtin-brand-mark">
                <BuiltInMark logo={tool.logo} size={26} decorative />
              </span>
              <h1>{tool.name}</h1>
            </div>
            <div className="builtin-detail__mottos">
              <p className="builtin-entry__tagline">{tool.tagline}</p>
              {tool.motto && (
                <p className="builtin-entry__motto technical-label">
                  {tool.motto}
                </p>
              )}
            </div>
            <div className="builtin-detail__lead-actions">
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="builtin-cta builtin-cta--primary"
              >
                {b.openApp} <span aria-hidden="true">↗</span>
              </a>
              {tool.gallery?.length > 0 && (
                <a href="#galeria-funcionalidades" className="builtin-cta builtin-cta--secondary">
                  {b.exploreModules} <span aria-hidden="true">↓</span>
                </a>
              )}
              {tool.documentationUrl && (
                <a href={tool.documentationUrl} className="text-link" target="_blank" rel="noopener noreferrer">
                  {b.documentation}
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <figure className="case-hero">
        <div className="builtin-plate__media">
          <Image
            src={tool.heroImage.src}
            alt={tool.heroImage.alt}
            fill
            preload
            quality={88}
            sizes="(min-width: 1440px) 1440px, 92vw"
          />
        </div>
        <figcaption className="site-grid technical-label">
          <span>{tool.heroImage.caption}</span>
          <span>{b.detailArchivePrefix}{tool.index}</span>
        </figcaption>
      </figure>

      <div className="builtin-detail__body site-grid">
        <EditorialSection
          className="case-intro builtin-detail__context grid-12"
          aria-labelledby="builtin-context-title"
          data-atlas-section="02"
          data-atlas-label={b.detailContextLabel}
        >
          <div className="case-intro__label">
            <span className="technical-label section-index">{b.detailContextEyebrow}</span>
          </div>
          <div className="case-intro__lead">
            <h2 id="builtin-context-title">{tool.description}</h2>
          </div>
          <div className="case-intro__text">
            <p>{tool.context}</p>
            {(tool.technicalNote || b.detailContextLocalParagraph) && (
              <p style={{ marginTop: '1.25rem' }}>{tool.technicalNote || b.detailContextLocalParagraph}</p>
            )}
          </div>
          <div className="builtin-overview__meta">
            <ProjectMetadata items={metadataItems} />
          </div>
          {tool.triad?.length > 0 && (
            <div className="builtin-triad" aria-label={`${b.dimensionsAriaPrefix} ${tool.name}`}>
              {tool.triad.map((pillar) => (
                <div className="builtin-triad__item" key={pillar.index}>
                  <div className="builtin-triad__head">
                    <span className="technical-label technical-label--blue">{pillar.index}</span>
                    <span className="technical-label">{pillar.module}</span>
                  </div>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.summary}</p>
                </div>
              ))}
            </div>
          )}
        </EditorialSection>

        {spotlightItems.length > 0 && (
          <section
            className="builtin-spotlight"
            aria-labelledby="detail-spotlight-title"
            data-atlas-section="03"
            data-atlas-label={spotlightSectionLabel}
          >
            <header className="builtin-spotlight__head grid-12">
              <div className="builtin-spotlight__label">
                <span className="technical-label section-index">{spotlightEyebrow}</span>
              </div>
              <div className="builtin-spotlight__intro">
                <h3 id="detail-spotlight-title">{spotlightTitle}</h3>
                <p>{spotlightText}</p>
              </div>
            </header>

            <div className="builtin-spotlight__grid">
              {spotlightItems.map(({ item, index }) => (
                <article className="builtin-spotlight__card" key={item.id}>
                  <div className="builtin-spotlight__media">
                    <Image
                      src={item.src}
                      alt={`${tool.name} — ${item.title}`}
                      fill
                      loading="lazy"
                      quality={88}
                      sizes="(max-width: 820px) 100vw, 46vw"
                    />
                  </div>
                  <div className="builtin-spotlight__body">
                    <span className="technical-label technical-label--blue">
                      {item.index} · {item.module}
                    </span>
                    <h4>{item.title}</h4>
                    <p>{item.summary}</p>
                    <button
                      type="button"
                      className="builtin-spotlight__trigger"
                      onClick={() => inspectInGallery(index)}
                    >
                      {b.inspectInGallery} <span aria-hidden="true">↓</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <BuiltInGallery
          gallery={tool.gallery}
          toolIndex={tool.index}
          toolName={tool.name}
          selectedIndex={galleryIndex}
          onSelectIndex={setGalleryIndex}
        />
      </div>

      <section
        className="case-contact site-grid grid-12"
        aria-labelledby="builtin-contact-title"
        data-atlas-section="05"
        data-atlas-label={b.detailContactLabel}
      >
        <span className="technical-label section-index">{b.detailContactEyebrow}</span>
        <div>
          <h2 id="builtin-contact-title">{b.detailContactTitle}</h2>
          <div className="builtin-detail__lead-actions">
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="builtin-cta builtin-cta--primary"
            >
              {b.openApp} <span aria-hidden="true">↗</span>
            </a>
            <a href={`mailto:${site.email}`} className="text-link">
              {b.detailSendEmail}
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
