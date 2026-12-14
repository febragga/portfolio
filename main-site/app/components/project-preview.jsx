import Link from 'next/link'
import Image from 'next/image'
import { formatTaxonomyLabel, getProjectYearLabel } from '@/lib/projects'
import { resolveRenderableImageSource } from '@/lib/portfolio/assets/asset-resolver'
import { DEFAULT_LOCALE, localizePath } from '@/lib/i18n'

export default function ProjectPreview({
  project,
  locale = DEFAULT_LOCALE,
  indexLabel,
  className = '',
  mediaClassName = '',
  imageSizes = '(max-width: 820px) 100vw, 42vw',
  imageQuality = 82,
  style,
  variant = 'archive',
}) {
  const typeLabel = formatTaxonomyLabel('projectType', project.projectType, locale)
  const categoryLabel = formatTaxonomyLabel('category', project.category, locale)
  const yearLabel = getProjectYearLabel(project.year, locale)
  const href = localizePath(locale, `/projetos/${project.slug}`)
  const resolvedThumb = resolveRenderableImageSource(project.thumbnail)

  if (variant === 'selected') {
    return (
      <Link
        href={href}
        className={className}
        data-slug={project.slug}
        style={style}
      >
        <div className={`selected-project__media ${mediaClassName}`.trim()}>
          <Image
            src={resolvedThumb.src}
            alt={project.title}
            fill
            unoptimized={resolvedThumb.unoptimized}
            loading="lazy"
            quality={imageQuality}
            sizes={imageSizes}
          />
        </div>
        <div className="selected-project__caption">
          <div className="selected-project__head technical-label">
            <span className="selected-project__index">{indexLabel}</span>
            <span className="selected-project__year">{yearLabel}</span>
          </div>
          <h3>{project.title}</h3>
          <div className="selected-project__meta technical-label">
            <span>{typeLabel}</span>
            <span>{categoryLabel}</span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={href}
      className={className}
      data-slug={project.slug}
      style={style}
    >
      <div className="archive-card__media">
        <Image
          src={resolvedThumb.src}
          alt={project.title}
          fill
          unoptimized={resolvedThumb.unoptimized}
          loading="lazy"
          quality={imageQuality}
          sizes={imageSizes}
        />
      </div>
      <div className="archive-card__info">
        <span className="archive-card__number technical-label">{String(project.id).padStart(2, '0')}</span>
        <h2>{project.title}</h2>
        <div className="archive-card__meta technical-label">
          <span>{typeLabel}</span>
          <span>{categoryLabel}</span>
        </div>
        <span className="archive-card__year technical-label">{yearLabel}</span>
        <span className="archive-card__action technical-label" aria-hidden="true">↗</span>
      </div>
    </Link>
  )
}
