'use client'

import Link from 'next/link'
import { useLocale } from '@/components/locale-provider'
import { localizePath } from '@/lib/i18n'

export default function NotFound() {
  const { locale, dictionary } = useLocale()
  const nf = dictionary.states.notFound

  return (
    <main id="conteudo" className="system-state site-grid grid-12">
      <span className="system-state__code" aria-hidden="true">404</span>
      <div className="system-state__content">
        <span className="technical-label technical-label--blue section-index">{nf.eyebrow}</span>
        <h1>{nf.title}</h1>
        <p>{nf.description}</p>
        <div className="system-state__actions">
          <Link href={localizePath(locale, '/')} className="text-link">{nf.homeCta}</Link>
          <Link href={localizePath(locale, '/projetos')} className="text-link">{nf.projectsCta}</Link>
        </div>
      </div>
    </main>
  )
}
