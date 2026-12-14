'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import CommandPalette from '@/components/command-palette'
import ArchTooltip from '@/components/arch-tooltip'
import ThemeMenu from '@/components/theme-menu'
import LanguageMenu from '@/components/language-menu'
import { useLocale } from '@/components/locale-provider'
import { localizePath, stripLocaleFromPathname } from '@/lib/i18n'

export default function SiteHeader() {
  const { locale, dictionary } = useLocale()
  const pathname = usePathname()
  const cleanPathname = stripLocaleFromPathname(pathname || '/')
  const [atlasIndex, setAtlasIndex] = useState(null)
  const [commandOpen, setCommandOpen] = useState(false)

  const navigation = [
    { href: '/projetos', label: dictionary.header.nav.projetos, number: '01' },
    { href: '/sobre', label: dictionary.header.nav.sobre, number: '02' },
    { href: '/contato', label: dictionary.header.nav.contato, number: '03' },
    { href: '/built-ins', label: dictionary.header.nav.builtIns, number: '04' },
    { href: '/portfolio', label: dictionary.header.nav.portfolio, number: '05' },
  ]

  useEffect(() => {
    const handleAtlasSection = (event) => setAtlasIndex(event.detail)
    window.addEventListener('atlas-section-change', handleAtlasSection)

    const frame = window.requestAnimationFrame(() => {
      const caseStudy = document.querySelector('[data-atlas-project]')
      setAtlasIndex(caseStudy
        ? {
            project: caseStudy.dataset.atlasProject,
            section: '01',
            label: dictionary.header.openingSectionLabel,
          }
        : null)
    })

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('atlas-section-change', handleAtlasSection)
    }
  }, [pathname, dictionary.header.openingSectionLabel])

  return (
    <header className="site-header">
      <div className="site-grid site-header__inner">
        <Link
          href={localizePath(locale, '/')}
          className="site-brand"
          aria-label={dictionary.header.brandAriaLabel}
        >
          <span className="site-brand__mark" aria-hidden="true" />
          <span className="site-brand__name">Fernando Braga</span>
        </Link>

        {atlasIndex && (
          <div className="site-header__atlas technical-label" aria-hidden="true">
            <span>{atlasIndex.project} / {atlasIndex.section}</span>
            <span>{atlasIndex.label}</span>
          </div>
        )}

        <div className="site-header__actions">
          <nav className="site-nav" aria-label={dictionary.header.primaryNavLabel}>
            {navigation.map((item) => {
              const isActive = cleanPathname === item.href || cleanPathname.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.href}
                  href={localizePath(locale, item.href)}
                  className="site-nav__link"
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="site-nav__number" aria-hidden="true">{item.number}</span>
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="site-header__tools">
            <div className="site-header__prefs">
              <ThemeMenu />
              <LanguageMenu />
            </div>
            <span className="site-header__divider" aria-hidden="true" />
            <ArchTooltip label={dictionary.header.indexTooltip}>
              <button
                type="button"
                className="command-trigger"
                onClick={() => setCommandOpen(true)}
                aria-haspopup="dialog"
                aria-keyshortcuts="Control+K Meta+K"
                aria-expanded={commandOpen}
              >
                <span className="command-trigger__label">{dictionary.header.indexLabel}</span>
                <kbd className="command-trigger__kbd" aria-hidden="true">⌘K</kbd>
              </button>
            </ArchTooltip>
          </div>
        </div>
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  )
}
