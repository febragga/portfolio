import { notFound } from 'next/navigation'
import { getBuiltInBySlug } from '@/lib/built-ins'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { createSocialImage, socialImageSize } from '@/lib/social-image'

export const size = socialImageSize
export const contentType = 'image/png'

export default async function BuiltInOpenGraphImage({ params }) {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  const tool = getBuiltInBySlug(slug, locale)
  const dict = getDictionary(locale)

  if (!tool) notFound()

  return createSocialImage({
    eyebrow: `BLT—${tool.index} · ${tool.fullName || tool.category}`,
    title: tool.name,
    detail: tool.motto
      ? `${tool.tagline} · ${tool.motto}`
      : `${tool.platform} · ${tool.technologies.join(' · ')} · ${tool.year}`,
    stamp: dict.site.ogArchiveStamp,
  })
}
