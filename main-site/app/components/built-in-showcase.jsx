'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import BuiltInMark from '@/components/built-in-mark'
import BuiltInGallery from '@/components/built-in-gallery'
import ProjectMetadata from '@/components/project-metadata'
import EditorialSection from '@/components/editorial-section'
import { useLocale } from '@/components/locale-provider'
import { getBuiltInMetadataItems } from '@/lib/built-ins'
import { localizePath } from '@/lib/i18n'

export default function BuiltInShowcase({ tool, isFirst = true }) {
  const { locale, dictionary } = useLocale()
  const b = dictionary.builtIns
  const [galleryIndex, setGalleryIndex] = useState(0)
  const metadataItems = getBuiltInMetadataItems(tool, locale)
  const gallerySectionId = `galeria-funcionalidades-${tool.slug}`
  const galleryTitleId = `builtin-gallery-title-${tool.slug}`
  const spotlightTitleId = `builtin-spotlight-title-${tool.slug}`
  const spotlightEyebrow = tool.spotlight?.eyebrowLabel
    ? `02 · ${tool.spotlight.eyebrowLabel}`
    : b.fabricationEyebrow
  const spotlightTitle = tool.spotlight?.title || b.fabricationTitle
  const spotlightText = tool.spotlight?.showcaseText || b.showcaseFabricationText
  const spotlightItems = (tool.spotlightIds || [])
    .map((id) => ({
      item: tool.gallery.find((entry) => entry.id === id),
      index: tool.gallery.findIndex((entry) => entry.id === id),
    }))
    .filter((entry) => Boolean(entry.item))

  const inspectInGallery = (index) => {
    setGalleryIndex(index)
    const target = document.getElementById(gallerySectionId)
    target?.scrollIntoView({ block: 'start' })
  }

  return (
    <article
      id={`builtin-${tool.slug}`}
      className={`builtin-entry site-grid ${isFirst ? '' : 'builtin-entry--subsequent'}`}
      aria-labelledby={`builtin-title-${tool.slug}`}
    >
      <header className="builtin-entry__head grid-12">
        <div className="builtin-entry__identity">
          <span className="technical-label technical-label--blue">
            {tool.index} · {tool.fullName || tool.category}
          </span>
          <div className="builtin-identity__row">
            <span className="builtin-brand-mark">
              <BuiltInMark logo={tool.logo} size={24} decorative />
            </span>
            <h2 id={`builtin-title-${tool.slug}`}>{tool.name}</h2>
          </div>
          <div className="builtin-entry__mottos">
            <p className="builtin-entry__tagline">{tool.tagline}</p>
            {tool.motto && (
              <p className="builtin-entry__motto technical-label">
                {tool.motto}
              </p>
            )}
          </div>
        </div>

        <div className="builtin-entry__actions">
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="builtin-cta builtin-cta--primary"
            aria-label={`${b.openApp} — ${tool.name}`}
          >
            {b.openApp} <span aria-hidden="true">↗</span>
          </a>
          <Link
            href={localizePath(locale, `/built-ins/${tool.slug}`)}
            className="builtin-cta builtin-cta--secondary"
            aria-label={`${b.aboutTool} — ${tool.name}`}
          >
            {b.aboutTool}
          </Link>
        </div>
      </header>

      <figure className="builtin-plate">
        <div className="builtin-plate__media">
          <Image
            src={tool.heroImage.src}
            alt={tool.heroImage.alt}
            fill
            preload={isFirst}
            loading={isFirst ? undefined : 'lazy'}
            quality={88}
            sizes="(min-width: 1440px) 1440px, 92vw"
          />
        </div>
        <figcaption className="technical-label">
          <span>{tool.index} / {tool.heroImage.caption}</span>
          <span>{tool.formats.join(' · ')}</span>
        </figcaption>
      </figure>

      <EditorialSection className="builtin-overview grid-12" aria-labelledby={`builtin-overview-${tool.slug}`}>
        <div className="builtin-overview__label">
          <span className="technical-label section-index">{b.conceptEyebrow}</span>
        </div>
        <div className="builtin-overview__copy">
          <h3 id={`builtin-overview-${tool.slug}`}>
            {tool.conceptHeading || b.conceptHeading}
          </h3>
          <p>{tool.description}</p>
          <p>{tool.context}</p>
          <Link
            href={localizePath(locale, `/built-ins/${tool.slug}`)}
            className="text-link"
            aria-label={`${b.readFullDossier} — ${tool.name}`}
          >
            {b.readFullDossier}
          </Link>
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
        <section className="builtin-spotlight" aria-labelledby={spotlightTitleId}>
          <header className="builtin-spotlight__head grid-12">
            <div className="builtin-spotlight__label">
              <span className="technical-label section-index">{spotlightEyebrow}</span>
            </div>
            <div className="builtin-spotlight__intro">
              <h3 id={spotlightTitleId}>{spotlightTitle}</h3>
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
                  <div className="builtin-spotlight__card-head">
                    <span className="technical-label technical-label--blue">
                      {item.index} · {item.module}
                    </span>
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.summary}</p>
                  <button
                    type="button"
                    className="builtin-spotlight__trigger"
                    onClick={() => inspectInGallery(index)}
                    aria-label={`${b.inspectInGallery} — ${item.title}`}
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
        sectionId={gallerySectionId}
        titleId={galleryTitleId}
        headingLevel={3}
      />
    </article>
  )
}
