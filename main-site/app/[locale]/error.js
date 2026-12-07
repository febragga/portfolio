'use client'

import Link from 'next/link'
import { useLocale } from '@/components/locale-provider'
import { localizePath } from '@/lib/i18n'

export default function ErrorPage({ reset }) {
  const { locale, dictionary } = useLocale()
  const err = dictionary.states.error

  return (
    <main id="conteudo" className="system-state site-grid grid-12">
      <span className="system-state__code" aria-hidden="true">ERR</span>
      <div className="system-state__content">
        <span className="technical-label technical-label--blue section-index">{err.eyebrow}</span>
        <h1>{err.title}</h1>
        <p>{err.description}</p>
        <div className="system-state__actions">
          <button type="button" className="text-link" onClick={reset}>{err.retryCta}</button>
          <Link href={localizePath(locale, '/projetos')} className="text-link">{err.projectsCta}</Link>
        </div>
      </div>
    </main>
  )
}
