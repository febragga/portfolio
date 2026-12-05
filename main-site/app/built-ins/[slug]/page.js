import { notFound } from 'next/navigation'
import BuiltInDetailClient from './built-in-detail-client'
import { builtIns, getBuiltInBySlug } from '@/lib/built-ins'
import { absoluteUrl, serializeJsonLd, site, titled } from '@/lib/site'
import '@/styles/projeto-detalhes.css'
import '@/styles/gallery.css'
import '@/styles/built-ins.css'

export async function generateMetadata({ params }) {
  const { slug } = await params
  const tool = getBuiltInBySlug(slug)
  if (!tool) return {}

  const path = `/built-ins/${tool.slug}`
  const titleLabel = tool.fullName ? `${tool.name} — ${tool.fullName}` : tool.name
  return {
    title: `${titleLabel} · Built-ins`,
    description: tool.description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: titled(`${titleLabel} · Built-ins`),
      description: tool.description,
      url: path,
      siteName: site.shortName,
      locale: site.locale,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: titled(`${titleLabel} · Built-ins`),
      description: tool.description,
    },
  }
}

export default async function BuiltInDetailPage({ params }) {
  const { slug } = await params
  const tool = getBuiltInBySlug(slug)

  if (!tool) notFound()

  const detailUrl = absoluteUrl(`/built-ins/${tool.slug}`)
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${detailUrl}#software`,
    url: tool.url,
    mainEntityOfPage: detailUrl,
    name: tool.name,
    description: tool.description,
    applicationCategory: 'DesignApplication',
    operatingSystem: tool.platform,
    datePublished: String(tool.year),
    screenshot: absoluteUrl(tool.heroImage.src),
    inLanguage: site.language,
    author: {
      '@type': 'Person',
      '@id': `${site.url}/#person`,
      name: 'Fernando Braga',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <BuiltInDetailClient tool={tool} />
    </>
  )
}

export function generateStaticParams() {
  return builtIns.map((tool) => ({ slug: tool.slug }))
}
