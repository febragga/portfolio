import Link from 'next/link'
import Image from 'next/image'
import { formatLabel, getProjectYearLabel } from '@/lib/projects'

export default function ProjectPreview({
  project,
  indexLabel,
  className = '',
  mediaClassName = '',
  imageSizes = '(max-width: 820px) 100vw, 42vw',
  imageQuality = 82,
  style,
  variant = 'archive',
}) {
  const typeLabel = formatLabel(project.projectType)
  const categoryLabel = formatLabel(project.category)
  const yearLabel = getProjectYearLabel(project.year)

  if (variant === 'selected') {
    return (
      <Link
        href={`/projetos/${project.slug}`}
        className={className}
        data-slug={project.slug}
        style={style}
      >
        <div className={`selected-project__media ${mediaClassName}`.trim()}>
          <Image
            src={project.thumbnail}
            alt={project.title}
            fill
            loading="lazy"
            quality={imageQuality}
            sizes={imageSizes}
          />
          <span className="selected-project__open" aria-hidden="true">↗</span>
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
      href={`/projetos/${project.slug}`}
      className={className}
      data-slug={project.slug}
      style={style}
    >
      <div className="archive-card__media">
        <Image
          src={project.thumbnail}
          alt={project.title}
          fill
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
