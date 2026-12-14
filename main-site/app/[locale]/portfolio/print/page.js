import PortfolioPrintClient from './print-client'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { buildPublicationDocument, parseExportConfigFromQuery } from '@/lib/portfolio'
import '@/styles/portfolio.css'
import '@/styles/portfolio-publication.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  return {
    title: `${dict.portfolio.metaTitle} — ${dict.portfolio.exportStudio.openPrintView}`,
    robots: { index: false, follow: false },
  }
}

export default async function PortfolioPrintPage({ params, searchParams }) {
  const { locale: rawLocale } = await params
  const resolvedSearchParams = await searchParams
  const locale = resolveLocale(rawLocale)
  const config = parseExportConfigFromQuery(resolvedSearchParams, locale)
  const publication = buildPublicationDocument({ config })
  const autoPrint = resolvedSearchParams?.autoprint === '1'

  return <PortfolioPrintClient publication={publication} autoPrint={autoPrint} />
}
