import { notFound } from 'next/navigation'
import {
  formatTaxonomyLabel,
  getLocalizedProjects,
  getProjectBySlug,
  isMeaningfulValue,
  projects,
} from '@/lib/projects'
import ProjetoDetailClient from './projeto-detail-client'
import {
  getLocaleMeta,
  LOCALES,
  localizePath,
  resolveLocale,
} from '@/lib/i18n'
import {
  absoluteUrl,
  buildAlternates,
  getAlternateOgLocales,
  serializeJsonLd,
  site,
  titled,
} from '@/lib/site'
import '@/styles/projeto-detalhes.css'

export async function generateMetadata({ params }) {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  const project = getProjectBySlug(slug, locale)
  if (!project) return {}

  const cleanPath = `/projetos/${project.slug}`
  const localizedUrl = localizePath(locale, cleanPath)
  const meta = getLocaleMeta(locale)

  return {
    title: project.title,
    description: project.description,
    alternates: buildAlternates(locale, cleanPath),
    openGraph: {
      title: titled(project.title),
      description: project.description,
      url: localizedUrl,
      siteName: site.shortName,
      locale: meta.ogLocale,
      alternateLocale: getAlternateOgLocales(locale),
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: titled(project.title),
      description: project.description,
    },
  }
}

export default async function ProjetoDetail({ params }) {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  const localizedProjects = getLocalizedProjects(locale)
  const currentIndex = localizedProjects.findIndex((item) => item.slug === slug)
  const project = currentIndex >= 0 ? localizedProjects[currentIndex] : null

  if (!project) notFound()

  const previousProject = currentIndex > 0 ? localizedProjects[currentIndex - 1] : null
  const nextProject = currentIndex < localizedProjects.length - 1 ? localizedProjects[currentIndex + 1] : null
  const meaningful = isMeaningfulValue
  const meta = getLocaleMeta(locale)
  const projectUrl = absoluteUrl(localizePath(locale, `/projetos/${project.slug}`))
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${projectUrl}#project`,
    url: projectUrl,
    name: project.title,
    description: project.description,
    image: absoluteUrl(project.image),
    dateCreated: meaningful(project.year) ? String(project.year) : undefined,
    genre: formatTaxonomyLabel('category', project.category, locale),
    inLanguage: meta.htmlLang,
    creator: {
      '@type': 'Person',
      '@id': `${site.url}/#person`,
      name: 'Fernando Braga',
    },
    contentLocation: meaningful(project.location)
      ? formatTaxonomyLabel('location', project.location, locale)
      : undefined,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <ProjetoDetailClient
        project={project}
        previousProject={previousProject}
        nextProject={nextProject}
      />
    </>
  )
}

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.slug })),
  )
}
