'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Dialog } from '@base-ui/react/dialog'
import { Command } from 'cmdk'
import { toast } from 'sonner'
import {
  projects,
  formatLabel,
  getProjectSearchString,
  getProjectYearLabel,
  normalizeText,
} from '@/lib/projects'
import { builtIns, getBuiltInSearchString } from '@/lib/built-ins'
import { site } from '@/lib/site'
import { THEME_OPTIONS } from '@/lib/theme'
import { ThemeIcon } from '@/components/theme-menu'
import { setThemePreference, useThemePreference } from '@/components/use-theme'

const pages = [
  { href: '/', number: '00', label: 'Início', meta: 'Página inicial' },
  { href: '/projetos', number: '01', label: 'Arquivo de projetos', meta: `${projects.length} entradas` },
  { href: '/sobre', number: '02', label: 'Sobre Fernando Braga', meta: 'Trajetória & CV' },
  { href: '/contato', number: '03', label: 'Contato', meta: 'Canais diretos' },
  { href: '/built-ins', number: '04', label: 'Built-ins', meta: `${builtIns.length} ferramenta` },
]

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
  const [search, setSearch] = useState('')
  const inputRef = useRef(null)
  const preference = useThemePreference()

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
    router.push(href)
  }

  const copyEmail = async () => {
    handleOpenChange(false)
    try {
      await navigator.clipboard.writeText(site.email)
      toast.success('E-mail copiado', { description: site.email })
    } catch {
      toast.error('Não foi possível copiar o e-mail', { description: site.email })
    }
  }

  const clearSearch = () => {
    setSearch('')
    inputRef.current?.focus()
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="command-overlay" />
        <Dialog.Popup
          className="command-positioner"
          aria-label="Índice rápido do portfólio"
          initialFocus={inputRef}
        >
          <div className="command-dialog">
            <div className="command-head">
              <Dialog.Title className="command-head__title">Índice rápido</Dialog.Title>
              <button
                type="button"
                className="command-head__close"
                onClick={() => handleOpenChange(false)}
              >
                Fechar
              </button>
            </div>

            <Command
              label="Buscar projetos, páginas e ações"
              filter={accentInsensitiveFilter}
              loop
            >
              <div className="command-input-wrap">
                <span className="command-input-wrap__prompt" aria-hidden="true">⌕</span>
                <Command.Input
                  ref={inputRef}
                  value={search}
                  onValueChange={setSearch}
                  placeholder="Buscar projeto, tipologia, natureza, ano ou local..."
                  className="command-input"
                />
                {search.length > 0 && (
                  <button
                    type="button"
                    className="command-input-wrap__clear"
                    onClick={clearSearch}
                    aria-label="Limpar busca"
                  >
                    Limpar
                  </button>
                )}
              </div>

              <Command.List className="command-list">
                <Command.Empty className="command-empty">
                  <p>Nenhuma entrada corresponde a &ldquo;{search}&rdquo;.</p>
                  <div className="command-empty__actions">
                    <button type="button" className="copy-pill" onClick={clearSearch}>
                      Limpar busca
                    </button>
                    <button type="button" className="copy-pill" onClick={() => navigate('/projetos')}>
                      Ver arquivo completo
                    </button>
                  </div>
                </Command.Empty>

                <Command.Group heading="Navegação" className="command-group">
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

                <Command.Group heading="Built-ins" className="command-group">
                  {builtIns.map((tool) => (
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

                <Command.Group heading="Projetos" className="command-group">
                  {projects.map((project) => {
                    const meta = `${formatLabel(project.projectType)} · ${formatLabel(project.category)} · ${getProjectYearLabel(project.year)}`
                    return (
                      <Command.Item
                        key={project.slug}
                        value={getProjectSearchString(project)}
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

                <Command.Group heading="Ações" className="command-group">
                  {builtIns[0] && (
                    <Command.Item
                      value={`Abrir ${builtIns[0].name} ${builtIns[0].fullName || ''} aplicacao web cad bim three.js`}
                      onSelect={() => {
                        handleOpenChange(false)
                        window.open(builtIns[0].url, '_blank', 'noopener,noreferrer')
                      }}
                      className="command-item"
                    >
                      <span className="command-item__index">↗</span>
                      <span className="command-item__body">
                        <span className="command-item__title">Abrir {builtIns[0].name}</span>
                        <span className="command-item__meta">
                          {builtIns[0].fullName ? `${builtIns[0].fullName} · Nova aba` : 'Aplicação web · Nova aba'}
                        </span>
                      </span>
                      <span className="command-item__arrow" aria-hidden="true">↗</span>
                    </Command.Item>
                  )}
                  <Command.Item
                    value="Copiar e-mail de contato email mailto"
                    onSelect={copyEmail}
                    className="command-item"
                  >
                    <span className="command-item__index">⌘</span>
                    <span className="command-item__body">
                      <span className="command-item__title">Copiar e-mail de contato</span>
                      <span className="command-item__meta">{site.email}</span>
                    </span>
                    <span className="command-item__arrow" aria-hidden="true">⎘</span>
                  </Command.Item>
                  <Command.Item
                    value="Abrir Curriculum Vitae CV PDF documento"
                    onSelect={() => {
                      handleOpenChange(false)
                      window.open('/docs/CV.pdf', '_blank', 'noopener,noreferrer')
                    }}
                    className="command-item"
                  >
                    <span className="command-item__index">↗</span>
                    <span className="command-item__body">
                      <span className="command-item__title">Abrir Curriculum Vitae (PDF)</span>
                      <span className="command-item__meta">Documento</span>
                    </span>
                    <span className="command-item__arrow" aria-hidden="true">↗</span>
                  </Command.Item>
                </Command.Group>
                <Command.Group heading="Tema" className="command-group">
                  {THEME_OPTIONS.map(({ value, label }) => (
                    <Command.Item
                      key={value}
                      value={`Tema ${label} ${value}`}
                      onSelect={() => {
                        setThemePreference(value)
                        handleOpenChange(false)
                      }}
                      className="command-item"
                    >
                      <span className="command-item__index"><ThemeIcon theme={value} /></span>
                      <span className="command-item__body">
                        <span className="command-item__title">{label}</span>
                        {preference === value && <span className="command-item__meta">Tema atual</span>}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
            </Command>

            <div className="command-footer">
              <span>↑↓ navegar · ↵ abrir · Esc fechar</span>
              <span>⌘K / Ctrl+K</span>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
