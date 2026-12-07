import { getDictionary, resolveLocale } from '@/lib/i18n'
import { createSocialImage, socialImageSize } from '@/lib/social-image'

export const size = socialImageSize
export const contentType = 'image/png'

export default async function OpenGraphImage({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)

  return createSocialImage({
    eyebrow: dict.site.ogEyebrow,
    title: dict.site.ogTitle,
    detail: dict.site.ogDetail,
    stamp: dict.site.ogArchiveStamp,
  })
}
