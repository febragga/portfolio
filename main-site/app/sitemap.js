import { projects } from '@/lib/projects'
import { builtIns } from '@/lib/built-ins'
import { absoluteUrl } from '@/lib/site'

export default function sitemap() {
  const staticRoutes = [
    { path: '/', changeFrequency: 'monthly', priority: 1 },
    { path: '/projetos', changeFrequency: 'monthly', priority: 0.9 },
    { path: '/sobre', changeFrequency: 'yearly', priority: 0.7 },
    { path: '/contato', changeFrequency: 'yearly', priority: 0.6 },
    { path: '/built-ins', changeFrequency: 'monthly', priority: 0.9 },
  ]

  return [
    ...staticRoutes.map(({ path, changeFrequency, priority }) => ({
      url: absoluteUrl(path),
      changeFrequency,
      priority,
    })),
    ...builtIns.map((tool) => ({
      url: absoluteUrl(`/built-ins/${tool.slug}`),
      changeFrequency: 'monthly',
      priority: 0.85,
      images: [absoluteUrl(tool.heroImage.src)],
    })),
    ...projects.map((project) => ({
      url: absoluteUrl(`/projetos/${project.slug}`),
      changeFrequency: 'yearly',
      priority: 0.8,
      images: [absoluteUrl(project.image)],
    })),
  ]
}
