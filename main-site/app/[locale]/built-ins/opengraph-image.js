import { getDictionary, resolveLocale } from '@/lib/i18n'
import { createSocialImage, socialImageSize } from '@/lib/social-image'

export const size = socialImageSize
export const contentType = 'image/png'

export default async function BuiltInsOpenGraphImage({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)

  return createSocialImage({
    eyebrow: dict.site.builtInsOgEyebrow,
    title: dict.site.builtInsOgTitle,
    detail: dict.site.builtInsOgDetail,
    stamp: dict.site.ogArchiveStamp,
  })
}
