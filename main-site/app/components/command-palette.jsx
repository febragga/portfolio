'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Dialog } from '@base-ui/react/dialog'
import { Command } from 'cmdk'
import { toast } from 'sonner'
import {
  formatTaxonomyLabel,
  getLocalizedProjects,
  getProjectSearchString,
  getProjectYearLabel,
  normalizeText,
} from '@/lib/projects'
import { getBuiltInSearchString, getLocalizedBuiltIns } from '@/lib/built-ins'
import { site } from '@/lib/site'
import { THEME_OPTIONS } from '@/lib/theme'
import { ThemeIcon } from '@/components/theme-menu'
import { setThemePreference, useThemePreference } from '@/components/use-theme'
import { useLocale } from '@/components/locale-provider'
import {
  buildLocaleSwitchUrl,
  LOCALES,
  LOCALE_META,
  localizePath,
  persistLocalePreference,
} from '@/lib/i18n'

const accentInsensitiveFilter = (value, search) => {
  const normalizedQuery = normalizeText(search).trim()
  if (!normalizedQuery) return 1
  const normalizedValue = normalizeText(value)
  if (normalizedValue.startsWith(normalizedQuery)) return 1
  if (normalizedValue.includes(` ${normalizedQuery}`)) return 0.75
  const tokens = normalizedQuery.split(/\s+/)
  const words = normalizedValue.split(/[^\p{L}\p{N}]+/u)
  return tokens.every((token) => words.some((word) => word.startsWith(token))) ? 0.5 : 0
}

export default function CommandPalette({ open, onOpenChange }) {
  const router = useRouter()
  const pathname = usePathname()
  const { locale, dictionary } = useLocale()
  const [search, setSearch] = useState('')
  const inputRef = useRef(null)
  const preference = useThemePreference()

  const localizedProjects = useMemo(() => getLocalizedProjects(locale), [locale])
  const localizedBuiltIns = useMemo(() => getLocalizedBuiltIns(locale), [locale])

  const pages = useMemo(() => {
    const cmdNav = dictionary.command.nav
    return [
      { href: '/', number: '00', label: cmdNav.home.label, meta: cmdNav.home.meta },
      {
        href: '/projetos',
        number: '01',
        label: cmdNav.projetos.label,
        meta: `${localizedProjects.length} ${cmdNav.projetos.metaSuffix}`,
      },
      { href: '/sobre', number: '02', label: cmdNav.sobre.label, meta: cmdNav.sobre.meta },
      { href: '/contato', number: '03', label: cmdNav.contato.label, meta: cmdNav.contato.meta },
      {
        href: '/built-ins',
        number: '04',
        label: cmdNav.builtIns.label,
        meta: `${localizedBuiltIns.length} ${localizedBuiltIns.length === 1 ? cmdNav.builtIns.metaSingular : cmdNav.builtIns.metaPlural}`,
      },
      {
        href: '/portfolio',
        number: '05',
        label: cmdNav.portfolio.label,
        meta: cmdNav.portfolio.meta,
      },
    ]
  }, [dictionary.command.nav, localizedProjects.length, localizedBuiltIns.length])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (!event.repeat && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (!open && document.querySelector('[aria-modal="true"]')) return
        event.preventDefault()
        if (open) setSearch('')
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onOpenChange])

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) setSearch('')
    onOpenChange(nextOpen)
  }

  const navigate = (href) => {
    handleOpenChange(false)
    router.push(localizePath(locale, href))
  }

  const switchLocale = (targetLocale) => {
    handleOpenChange(false)
    if (targetLocale === locale) return
    persistLocalePreference(targetLocale)
    const query = typeof window !== 'undefined' ? window.location.search : ''
    const hash = typeof window !== 'undefined' ? window.location.hash : ''
    router.push(buildLocaleSwitchUrl(targetLocale, pathname || '/', query, hash))
  }

  const copyEmail = async () => {
    handleOpenChange(false)
    try {
      await navigator.clipboard.writeText(site.email)
      toast.success(dictionary.command.copyEmailSuccess, { description: site.email })
    } catch {
      toast.error(dictionary.command.copyEmailError, { description: site.email })
    }
  }

  const clearSearch = () => {
    setSearch('')
    inputRef.current?.focus()
  }

  const cmd = dictionary.command

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="command-overlay" />
        <Dialog.Popup
          className="command-positioner"
          aria-label={cmd.dialogAriaLabel}
          initialFocus={inputRef}
        >
          <div className="command-dialog">
            <div className="command-head">
              <Dialog.Title className="command-head__title">{cmd.title}</Dialog.Title>
              <button
                type="button"
                className="command-head__close"
                onClick={() => handleOpenChange(false)}
              >
                {cmd.close}
              </button>
            </div>

            <Command
              label={cmd.commandLabel}
              filter={accentInsensitiveFilter}
              loop
            >
              <div className="command-input-wrap">
                <span className="command-input-wrap__prompt" aria-hidden="true">⌕</span>
                <Command.Input
                  ref={inputRef}
                  value={search}
                  onValueChange={setSearch}
                  placeholder={cmd.placeholder}
                  className="command-input"
                />
                {search.length > 0 && (
                  <button
                    type="button"
                    className="command-input-wrap__clear"
                    onClick={clearSearch}
                    aria-label={cmd.clearAria}
                  >
                    {cmd.clearLabel}
                  </button>
                )}
              </div>

              <Command.List className="command-list">
                <Command.Empty className="command-empty">
                  <p>{cmd.emptyPrefix} &ldquo;{search}&rdquo;.</p>
                  <div className="command-empty__actions">
                    <button type="button" className="copy-pill" onClick={clearSearch}>
                      {cmd.clearSearchCta}
                    </button>
                    <button type="button" className="copy-pill" onClick={() => navigate('/projetos')}>
                      {cmd.fullArchiveCta}
                    </button>
                  </div>
                </Command.Empty>

                <Command.Group heading={cmd.groups.navigation} className="command-group">
                  {pages.map((page) => (
                    <Command.Item
                      key={page.href}
                      value={`${page.label} ${page.meta} ${page.href}`}
                      onSelect={() => navigate(page.href)}
                      className="command-item"
                    >
                      <span className="command-item__index">{page.number}</span>
                      <span className="command-item__body">
                        <span className="command-item__title">{page.label}</span>
                        <span className="command-item__meta">{page.meta}</span>
                      </span>
                      <span className="command-item__arrow" aria-hidden="true">↗</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading={cmd.groups.builtIns} className="command-group">
                  {localizedBuiltIns.map((tool) => (
                    <Command.Item
                      key={tool.slug}
                      value={getBuiltInSearchString(tool)}
                      onSelect={() => navigate(`/built-ins/${tool.slug}`)}
                      className="command-item"
                    >
                      <span className="command-item__index">{tool.index}</span>
                      <span className="command-item__body">
                        <span className="command-item__title">{tool.name}</span>
                        <span className="command-item__meta">
                          {tool.fullName || tool.category} · {tool.year}
                        </span>
                      </span>
                      <span className="command-item__arrow" aria-hidden="true">↗</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading={cmd.groups.projects} className="command-group">
                  {localizedProjects.map((project) => {
                    const meta = `${formatTaxonomyLabel('projectType', project.projectType, locale)} · ${formatTaxonomyLabel('category', project.category, locale)} · ${getProjectYearLabel(project.year, locale)}`
                    return (
                      <Command.Item
                        key={project.slug}
                        value={getProjectSearchString(project, locale)}
                        onSelect={() => navigate(`/projetos/${project.slug}`)}
                        className="command-item"
                      >
                        <span className="command-item__index">{String(project.id).padStart(2, '0')}</span>
                        <span className="command-item__body">
                          <span className="command-item__title">{project.title}</span>
                          <span className="command-item__meta">{meta}</span>
                        </span>
                        <span className="command-item__arrow" aria-hidden="true">↗</span>
                      </Command.Item>
                    )
                  })}
                </Command.Group>

                <Command.Group heading={cmd.groups.actions} className="command-group">
                  {localizedBuiltIns.map((tool) => (
                    <Command.Item
                      key={`open-${tool.slug}`}
                      value={`${cmd.openToolPrefix} ${tool.name} ${tool.fullName || ''} ${tool.category} app web`}
                      onSelect={() => {
                        handleOpenChange(false)
                        window.open(tool.url, '_blank', 'noopener,noreferrer')
                      }}
                      className="command-item"
                    >
                      <span className="command-item__index">↗</span>
                      <span className="command-item__body">
                        <span className="command-item__title">{cmd.openToolPrefix} {tool.name}</span>
                        <span className="command-item__meta">
                          {tool.fullName
                            ? `${tool.fullName} · ${cmd.openToolMetaNewTab}`
                            : cmd.openToolMetaWebApp}
                        </span>
                      </span>
                      <span className="command-item__arrow" aria-hidden="true">↗</span>
                    </Command.Item>
                  ))}
                  <Command.Item
                    value={cmd.copyEmailKeywords}
                    onSelect={copyEmail}
                    className="command-item"
                  >
                    <span className="command-item__index">⌘</span>
                    <span className="command-item__body">
                      <span className="command-item__title">{cmd.copyEmailTitle}</span>
                      <span className="command-item__meta">{site.email}</span>
                    </span>
                    <span className="command-item__arrow" aria-hidden="true">⎘</span>
                  </Command.Item>
                  <Command.Item
                    value={cmd.openCvKeywords}
                    onSelect={() => {
                      handleOpenChange(false)
                      window.open('/docs/CV.pdf', '_blank', 'noopener,noreferrer')
                    }}
                    className="command-item"
                  >
                    <span className="command-item__index">↗</span>
                    <span className="command-item__body">
                      <span className="command-item__title">{cmd.openCvTitle}</span>
                      <span className="command-item__meta">{cmd.openCvMeta}</span>
                    </span>
                    <span className="command-item__arrow" aria-hidden="true">↗</span>
                  </Command.Item>
                </Command.Group>

                <Command.Group heading={cmd.groups.language} className="command-group">
                  {LOCALES.map((optionLocale) => {
                    const meta = LOCALE_META[optionLocale]
                    return (
                      <Command.Item
                        key={optionLocale}
                        value={`${cmd.groups.language} ${meta.nativeName} ${meta.code} ${optionLocale}`}
                        onSelect={() => switchLocale(optionLocale)}
                        className="command-item"
                      >
                        <span className="command-item__index">{meta.code}</span>
                        <span className="command-item__body">
                          <span className="command-item__title" lang={meta.htmlLang}>{meta.nativeName}</span>
                          {locale === optionLocale && (
                            <span className="command-item__meta">{cmd.currentLocaleMeta}</span>
                          )}
                        </span>
                      </Command.Item>
                    )
                  })}
                </Command.Group>

                <Command.Group heading={cmd.groups.theme} className="command-group">
                  {THEME_OPTIONS.map(({ value }) => {
                    const label = dictionary.theme[value]
                    return (
                      <Command.Item
                        key={value}
                        value={`${cmd.groups.theme} ${label} ${value}`}
                        onSelect={() => {
                          setThemePreference(value)
                          handleOpenChange(false)
                        }}
                        className="command-item"
                      >
                        <span className="command-item__index"><ThemeIcon theme={value} /></span>
                        <span className="command-item__body">
                          <span className="command-item__title">{label}</span>
                          {preference === value && (
                            <span className="command-item__meta">{dictionary.theme.current}</span>
                          )}
                        </span>
                      </Command.Item>
                    )
                  })}
                </Command.Group>
              </Command.List>
            </Command>

            <div className="command-footer">
              <span>{cmd.footerShortcuts}</span>
              <span>⌘K / Ctrl+K</span>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
