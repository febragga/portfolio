import { getDictionary, resolveLocale } from '@/lib/i18n'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  return pageMetadata({
    title: dict.archive.metaTitle,
    description: dict.archive.metaDescription,
    path: '/projetos',
    locale,
  })
}

export default function ProjetosLayout({ children }) {
  return children
}
