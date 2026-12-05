import { notFound } from 'next/navigation'
import { getBuiltInBySlug } from '@/lib/built-ins'
import { createSocialImage, socialImageSize } from '@/lib/social-image'

export const size = socialImageSize
export const contentType = 'image/png'

export default async function BuiltInOpenGraphImage({ params }) {
  const { slug } = await params
  const tool = getBuiltInBySlug(slug)

  if (!tool) notFound()

  return createSocialImage({
    eyebrow: `BLT—${tool.index} · ${tool.fullName || tool.category}`,
    title: tool.name,
    detail: tool.motto
      ? `${tool.tagline} · ${tool.motto}`
      : `${tool.platform} · ${tool.technologies.join(' · ')} · ${tool.year}`,
  })
}
