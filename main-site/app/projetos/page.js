'use client'

import { useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Drawer } from 'vaul'
import NumberFlow from '@number-flow/react'
import ArchSelect from '@/components/arch-select'
import ProjectPreview from '@/components/project-preview'
import {
  projects,
  getCategories,
  getProjectTypes,
  getLocations,
  getYears,
  getStatus,
  formatLabel,
  normalizeText,
  getProjectSearchString,
} from '@/lib/projects'
import '@/styles/projetos.css'

const FILTER_SECTIONS = [
  { key: 'projectType', label: 'Natureza', getOptions: getProjectTypes },
  { key: 'category', label: 'Tipologia', getOptions: getCategories },
  { key: 'year', label: 'Ano', getOptions: getYears },
  { key: 'status', label: 'Status', getOptions: getStatus },
  { key: 'location', label: 'Local', getOptions: getLocations },
]

const SORT_OPTIONS = [
  { value: 'featured', label: 'Curadoria' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'oldest', label: 'Mais antigos' },
  { value: 'az', label: 'A–Z' },
]

const emptyFilters = {
  projectType: null,
  category: null,
  location: null,
  year: null,
  status: null,
}

const getCardFormat = (project, index, totalCount) => {
  const isDrawing = project.thumbnailFit === 'contain' || project.category === 'desenhos' || project.category === 'paisagismo'
  if (totalCount === 1) return isDrawing ? 'drawing' : 'wide'

  const slot = index % 6
  if (slot === 0) return isDrawing ? 'drawing-wide' : 'wide'
  if (slot === 1) return isDrawing ? 'drawing-compact' : 'compact'
  if (slot === 2) return isDrawing ? 'drawing-tall' : 'tall'
  if (slot === 3) return isDrawing ? 'drawing-feature' : 'feature'
  return isDrawing ? 'drawing' : 'standard'
}

export default function Projetos() {
  const [filters, setFilters] = useState(emptyFilters)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')
  const [view, setView] = useState('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const activeArchiveTransition = useRef(null)

  const filteredProjects = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim())
    const result = projects.filter((project) => {
      if (filters.projectType && project.projectType !== filters.projectType) return false
      if (filters.category && project.category !== filters.category) return false
      if (filters.location && project.location !== filters.location) return false
      if (filters.year && project.year !== filters.year) return false
      if (filters.status && project.status !== filters.status) return false
      if (normalizedQuery) {
        if (!getProjectSearchString(project).includes(normalizedQuery)) return false
      }
      return true
    })

    if (sort === 'newest') {
      return [...result].sort((a, b) => {
        const ya = Number.isFinite(Number(a.year)) ? Number(a.year) : -Infinity
        const yb = Number.isFinite(Number(b.year)) ? Number(b.year) : -Infinity
        return yb - ya
      })
    }
    if (sort === 'oldest') {
      return [...result].sort((a, b) => {
        const ya = Number.isFinite(Number(a.year)) ? Number(a.year) : Infinity
        const yb = Number.isFinite(Number(b.year)) ? Number(b.year) : Infinity
        return ya - yb
      })
    }
    if (sort === 'az') {
      return [...result].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))
    }
    return result
  }, [filters, query, sort])

  const activeFilters = FILTER_SECTIONS.flatMap(({ key, label }) => {
    const value = filters[key]
    return value ? [{ key, label, value }] : []
  })
  const hasActiveFilters = activeFilters.length > 0 || query.trim().length > 0

  const reorganizeArchive = (update) => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const quietTouchLayout = window.matchMedia('(hover: none), (max-width: 820px)').matches

    if (!document.startViewTransition || reducedMotion || quietTouchLayout) {
      update()
      return
    }

    activeArchiveTransition.current?.skipTransition()
    document.documentElement.classList.add('archive-reorganizing')
    const transition = document.startViewTransition(() => {
      flushSync(update)
    })
    activeArchiveTransition.current = transition
    transition.finished.finally(() => {
      if (activeArchiveTransition.current === transition) {
        document.documentElement.classList.remove('archive-reorganizing')
        activeArchiveTransition.current = null
      }
    })
  }

  const handleFilterChange = (key, value) => {
    reorganizeArchive(() => {
      setFilters((current) => ({ ...current, [key]: current[key] === value ? null : value }))
    })
  }

  const clearFilters = () => {
    reorganizeArchive(() => {
      setFilters(emptyFilters)
      setQuery('')
    })
  }

  const filterPanelContent = (
    <>
      <div className="archive-filters__body">
        {FILTER_SECTIONS.map(({ key, label, getOptions }) => (
          <section className="archive-filter" key={key}>
            <h2 className="technical-label">{label}</h2>
            <div className="archive-filter__options">
              {getOptions().map((option) => {
                const active = filters[key] === option
                return (
                  <button
                    type="button"
                    key={String(option)}
                    className="archive-filter__option"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(key, option)}
                  >
                    <span>{key === 'year' ? option : formatLabel(option)}</span>
                    <span aria-hidden="true">{active ? '×' : '+'}</span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      {hasActiveFilters && (
        <button type="button" className="archive-clear" onClick={clearFilters}>Limpar seleção</button>
      )}
    </>
  )

  return (
    <main id="conteudo" className="archive-page">
      <header className="archive-hero site-grid grid-12">
        <div className="archive-hero__index">
          <span className="technical-label technical-label--blue section-index">01 · Arquivo</span>
        </div>
        <div className="archive-hero__title">
          <h1>Projetos</h1>
          <p>Um índice de arquitetura, desenho, objetos, paisagem e investigação visual.</p>
        </div>
        <div className="archive-hero__count" aria-label={`${projects.length} projetos no arquivo`}>
          <span>{String(projects.length).padStart(2, '0')}</span>
          <small className="technical-label">Projetos no arquivo</small>
        </div>
      </header>

      <div className="archive-shell site-grid">
        <aside
          id="archive-filters"
          className="archive-filters"
          aria-label="Filtros de projetos"
        >
          {filterPanelContent}
        </aside>

        <Drawer.Root open={filtersOpen} onOpenChange={setFiltersOpen}>
          <Drawer.Portal>
            <Drawer.Overlay className="vaul-overlay" />
            <Drawer.Content className="vaul-content" aria-label="Filtros de projetos">
              <div className="vaul-handle-wrap">
                <span className="vaul-handle" aria-hidden="true" />
              </div>
              <div className="vaul-header">
                <Drawer.Title className="technical-label">Filtros do arquivo</Drawer.Title>
                <Drawer.Description className="visually-hidden">Selecione os critérios para refinar os projetos exibidos.</Drawer.Description>
                <button
                  type="button"
                  className="archive-icon-button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Fechar filtros"
                >
                  ×
                </button>
              </div>
              <div className="vaul-body">
                {filterPanelContent}
              </div>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>

        <div className="archive-content">
          <div className="archive-toolbar">
            <label className="archive-search">
              <span className="technical-label">Buscar</span>
              <span className="archive-search__field">
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Nome, tipo ou local"
                />
                {query.length > 0 ? (
                  <button
                    type="button"
                    className="archive-search__clear"
                    onClick={() => setQuery('')}
                    aria-label="Limpar busca"
                  >
                    ×
                  </button>
                ) : (
                  <span aria-hidden="true">⌕</span>
                )}
              </span>
            </label>

            <div className="archive-sort">
              <span id="archive-sort-label" className="technical-label">Ordenar</span>
              <ArchSelect
                value={sort}
                onValueChange={(nextSort) => reorganizeArchive(() => setSort(nextSort))}
                options={SORT_OPTIONS}
                labelId="archive-sort-label"
              />
            </div>

            <div className="archive-view" role="group" aria-label="Modo de visualização">
              <button type="button" aria-pressed={view === 'grid'} onClick={() => reorganizeArchive(() => setView('grid'))}>Galeria</button>
              <button type="button" aria-pressed={view === 'list'} onClick={() => reorganizeArchive(() => setView('list'))}>Índice</button>
            </div>

            <button
              type="button"
              className="archive-filter-trigger"
              aria-controls="archive-filters"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen(true)}
            >
              Filtros{activeFilters.length > 0 ? ` · ${activeFilters.length}` : ''}
            </button>
          </div>

          <div className="archive-results-head">
            <p className="technical-label" aria-live="polite">
              <NumberFlow
                value={filteredProjects.length}
                format={{ minimumIntegerDigits: 2 }}
              />{' '}
              resultado{filteredProjects.length === 1 ? '' : 's'}
            </p>
            <div className="section-rule" />
          </div>

          {hasActiveFilters && (
            <div className="archive-active-filters" aria-label="Filtros ativos">
              {activeFilters.map(({ key, label, value }) => (
                <button
                  type="button"
                  key={`${key}-${value}`}
                  onClick={() => handleFilterChange(key, value)}
                  aria-label={`Remover filtro ${label}: ${key === 'year' ? value : formatLabel(value)}`}
                >
                  <span className="archive-active-filters__key">{label}:</span>{' '}
                  <span>{key === 'year' ? value : formatLabel(value)}</span>{' '}
                  <span className="archive-active-filters__x" aria-hidden="true">×</span>
                </button>
              ))}
              {query.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={`Limpar busca ${query.trim()}`}
                >
                  <span className="archive-active-filters__key">Busca:</span>{' '}
                  <span>&ldquo;{query.trim()}&rdquo;</span>{' '}
                  <span className="archive-active-filters__x" aria-hidden="true">×</span>
                </button>
              )}
              {(activeFilters.length > 1 || (activeFilters.length >= 1 && query.trim().length > 0)) && (
                <button
                  type="button"
                  className="archive-active-filters__reset"
                  onClick={clearFilters}
                >
                  Limpar tudo
                </button>
              )}
            </div>
          )}

          <div className={`archive-projects archive-projects--${view}`}>
            {filteredProjects.map((project, index) => (
              <ProjectPreview
                key={project.slug}
                project={project}
                variant="archive"
                className={`archive-card archive-card--${getCardFormat(project, index, filteredProjects.length)}`}
                style={{ viewTransitionName: `archive-${project.slug}` }}
                imageQuality={76}
                imageSizes={view === 'list'
                  ? '(max-width: 820px) 1px, 18vw'
                  : '(max-width: 820px) 100vw, 42vw'}
              />
            ))}
          </div>

          {filteredProjects.length === 0 && (
            <div className="archive-empty">
              <span className="archive-empty__mark" aria-hidden="true" />
              <h2>Nenhum projeto corresponde à seleção.</h2>
              <button type="button" className="text-link" onClick={clearFilters}>Limpar filtros</button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
