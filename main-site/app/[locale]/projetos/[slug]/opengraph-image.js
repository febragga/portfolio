import { notFound } from 'next/navigation'
import { formatTaxonomyLabel, getProjectBySlug, isMeaningfulValue } from '@/lib/projects'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { createSocialImage, socialImageSize } from '@/lib/social-image'

export const size = socialImageSize
export const contentType = 'image/png'

export default async function ProjectOpenGraphImage({ params }) {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  const project = getProjectBySlug(slug, locale)
  const dict = getDictionary(locale)

  if (!project) notFound()

  const detailParts = [
    isMeaningfulValue(project.location) ? formatTaxonomyLabel('location', project.location, locale) : null,
    isMeaningfulValue(project.year) ? String(project.year) : null,
  ].filter(Boolean)

  return createSocialImage({
    eyebrow: `PRJ—${String(project.id).padStart(2, '0')} · ${formatTaxonomyLabel('projectType', project.projectType, locale)}`,
    title: project.title,
    detail: detailParts.join(' · ') || project.description,
    stamp: dict.site.ogArchiveStamp,
  })
}
