import { getDictionary, resolveLocale } from '@/lib/i18n'
import { buildPortfolioDocument } from '@/lib/portfolio'
import { createSocialImage, socialImageSize } from '@/lib/social-image'

export const size = socialImageSize
export const contentType = 'image/png'

export default async function PortfolioOpenGraphImage({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  const doc = buildPortfolioDocument({ locale })

  return createSocialImage({
    eyebrow: dict.site.portfolioOgEyebrow,
    title: dict.site.portfolioOgTitle,
    detail: dict.site.portfolioOgDetail,
    stamp: `${doc.metadata.editionLabel} · ${doc.metadata.chronologicalRange}`,
  })
}
