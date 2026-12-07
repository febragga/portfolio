'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useSearchParams } from 'next/navigation'
import { Drawer } from 'vaul'
import NumberFlow from '@number-flow/react'
import ArchSelect from '@/components/arch-select'
import ProjectPreview from '@/components/project-preview'
import { useLocale } from '@/components/locale-provider'
import { getLocaleMeta } from '@/lib/i18n'
import {
  formatTaxonomyLabel,
  getCategories,
  getLocations,
  getLocalizedProjects,
  getProjectSearchString,
  getProjectTypes,
  getStatus,
  getYears,
  normalizeText,
} from '@/lib/projects'
import '@/styles/projetos.css'

const emptyFilters = {
  projectType: null,
  category: null,
  location: null,
  year: null,
  status: null,
}

const VALID_SORTS = new Set(['featured', 'newest', 'oldest', 'az'])
const VALID_VIEWS = new Set(['grid', 'list'])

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

function readInitialStateFromParams(searchParams) {
  const yearParam = searchParams.get('year')
  const parsedYear = yearParam && Number.isFinite(Number(yearParam)) ? Number(yearParam) : null
  const sortParam = searchParams.get('sort')
  const viewParam = searchParams.get('view')

  return {
    filters: {
      projectType: searchParams.get('type') || null,
      category: searchParams.get('category') || null,
      location: searchParams.get('location') || null,
      year: parsedYear,
      status: searchParams.get('status') || null,
    },
    query: searchParams.get('q') || '',
    sort: VALID_SORTS.has(sortParam) ? sortParam : 'featured',
    view: VALID_VIEWS.has(viewParam) ? viewParam : 'grid',
  }
}

export default function ProjetosArchiveClient() {
  const { locale, dictionary } = useLocale()
  const a = dictionary.archive
  const searchParams = useSearchParams()

  const initial = useMemo(() => readInitialStateFromParams(searchParams), [searchParams])
  const [filters, setFilters] = useState(initial.filters)
  const [query, setQuery] = useState(initial.query)
  const [sort, setSort] = useState(initial.sort)
  const [view, setView] = useState(initial.view)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const activeArchiveTransition = useRef(null)

  const syncUrlState = useCallback((nextFilters, nextQuery, nextSort, nextView) => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    const params = url.searchParams

    const entries = [
      ['type', nextFilters.projectType],
      ['category', nextFilters.category],
      ['location', nextFilters.location],
      ['year', nextFilters.year != null ? String(nextFilters.year) : null],
      ['status', nextFilters.status],
      ['q', nextQuery.trim() || null],
      ['sort', nextSort !== 'featured' ? nextSort : null],
      ['view', nextView !== 'grid' ? nextView : null],
    ]

    for (const [key, val] of entries) {
      if (val) params.set(key, val)
      else params.delete(key)
    }

    const nextHref = `${url.pathname}${params.toString() ? `?${params.toString()}` : ''}${url.hash}`
    window.history.replaceState(window.history.state, '', nextHref)
  }, [])

  useEffect(() => {
    syncUrlState(filters, query, sort, view)
  }, [filters, query, sort, view, syncUrlState])

  const localizedProjects = useMemo(() => getLocalizedProjects(locale), [locale])
  const intlLocale = getLocaleMeta(locale).intlLocale

  const filterSections = useMemo(() => [
    { key: 'projectType', label: a.filterLabels.projectType, options: getProjectTypes(locale) },
    { key: 'category', label: a.filterLabels.category, options: getCategories(locale) },
    { key: 'year', label: a.filterLabels.year, options: getYears() },
    { key: 'status', label: a.filterLabels.status, options: getStatus() },
    { key: 'location', label: a.filterLabels.location, options: getLocations(locale) },
  ], [a.filterLabels, locale])

  const sortOptions = useMemo(() => [
    { value: 'featured', label: a.sortOptions.featured },
    { value: 'newest', label: a.sortOptions.newest },
    { value: 'oldest', label: a.sortOptions.oldest },
    { value: 'az', label: a.sortOptions.az },
  ], [a.sortOptions])

  const formatOptionLabel = (key, option) => (
    key === 'year' ? option : formatTaxonomyLabel(key, option, locale)
  )

  const filteredProjects = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim())
    const result = localizedProjects.filter((project) => {
      if (filters.projectType && project.projectType !== filters.projectType) return false
      if (filters.category && project.category !== filters.category) return false
      if (filters.location && project.location !== filters.location) return false
      if (filters.year && project.year !== filters.year) return false
      if (filters.status && project.status !== filters.status) return false
      if (normalizedQuery) {
        if (!getProjectSearchString(project, locale).includes(normalizedQuery)) return false
      }
      return true
    })

    if (sort === 'newest') {
      return [...result].sort((aItem, bItem) => {
        const ya = Number.isFinite(Number(aItem.year)) ? Number(aItem.year) : -Infinity
        const yb = Number.isFinite(Number(bItem.year)) ? Number(bItem.year) : -Infinity
        return yb - ya
      })
    }
    if (sort === 'oldest') {
      return [...result].sort((aItem, bItem) => {
        const ya = Number.isFinite(Number(aItem.year)) ? Number(aItem.year) : Infinity
        const yb = Number.isFinite(Number(bItem.year)) ? Number(bItem.year) : Infinity
        return ya - yb
      })
    }
    if (sort === 'az') {
      return [...result].sort((aItem, bItem) => aItem.title.localeCompare(bItem.title, intlLocale))
    }
    return result
  }, [filters, query, sort, localizedProjects, locale, intlLocale])

  const activeFilters = filterSections.flatMap(({ key, label }) => {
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
        {filterSections.map(({ key, label, options }) => (
          <section className="archive-filter" key={key}>
            <h2 className="technical-label">{label}</h2>
            <div className="archive-filter__options">
              {options.map((option) => {
                const active = filters[key] === option
                return (
                  <button
                    type="button"
                    key={String(option)}
                    className="archive-filter__option"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(key, option)}
                  >
                    <span>{formatOptionLabel(key, option)}</span>
                    <span aria-hidden="true">{active ? '×' : '+'}</span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      {hasActiveFilters && (
        <button type="button" className="archive-clear" onClick={clearFilters}>
          {a.clearSelection}
        </button>
      )}
    </>
  )

  return (
    <main id="conteudo" className="archive-page">
      <header className="archive-hero site-grid grid-12">
        <div className="archive-hero__index">
          <span className="technical-label technical-label--blue section-index">{a.heroEyebrow}</span>
        </div>
        <div className="archive-hero__title">
          <h1>{a.heroTitle}</h1>
          <p>{a.heroSubtitle}</p>
        </div>
        <div className="archive-hero__count" aria-label={`${localizedProjects.length} ${a.heroCountAriaSuffix}`}>
          <span>{String(localizedProjects.length).padStart(2, '0')}</span>
          <small className="technical-label">{a.heroCountLabel}</small>
        </div>
      </header>

      <div className="archive-shell site-grid">
        <aside
          id="archive-filters"
          className="archive-filters"
          aria-label={a.filtersAriaLabel}
        >
          {filterPanelContent}
        </aside>

        <Drawer.Root open={filtersOpen} onOpenChange={setFiltersOpen}>
          <Drawer.Portal>
            <Drawer.Overlay className="vaul-overlay" />
            <Drawer.Content className="vaul-content" aria-label={a.filtersAriaLabel}>
              <div className="vaul-handle-wrap">
                <span className="vaul-handle" aria-hidden="true" />
              </div>
              <div className="vaul-header">
                <Drawer.Title className="technical-label">{a.filtersDrawerTitle}</Drawer.Title>
                <Drawer.Description className="visually-hidden">{a.filtersDrawerDescription}</Drawer.Description>
                <button
                  type="button"
                  className="archive-icon-button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label={a.closeFiltersAria}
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
              <span className="technical-label">{a.searchLabel}</span>
              <span className="archive-search__field">
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={a.searchPlaceholder}
                />
                {query.length > 0 ? (
                  <button
                    type="button"
                    className="archive-search__clear"
                    onClick={() => setQuery('')}
                    aria-label={a.clearSearchAria}
                  >
                    ×
                  </button>
                ) : (
                  <span aria-hidden="true">⌕</span>
                )}
              </span>
            </label>

            <div className="archive-sort">
              <span id="archive-sort-label" className="technical-label">{a.sortLabel}</span>
              <ArchSelect
                value={sort}
                onValueChange={(nextSort) => reorganizeArchive(() => setSort(nextSort))}
                options={sortOptions}
                labelId="archive-sort-label"
              />
            </div>

            <div className="archive-view" role="group" aria-label={a.viewModeAria}>
              <button type="button" aria-pressed={view === 'grid'} onClick={() => reorganizeArchive(() => setView('grid'))}>
                {a.viewGallery}
              </button>
              <button type="button" aria-pressed={view === 'list'} onClick={() => reorganizeArchive(() => setView('list'))}>
                {a.viewIndex}
              </button>
            </div>

            <button
              type="button"
              className="archive-filter-trigger"
              aria-controls="archive-filters"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen(true)}
            >
              {a.filtersTrigger}{activeFilters.length > 0 ? ` · ${activeFilters.length}` : ''}
            </button>
          </div>

          <div className="archive-results-head">
            <p className="technical-label" aria-live="polite">
              <NumberFlow
                value={filteredProjects.length}
                format={{ minimumIntegerDigits: 2 }}
              />{' '}
              {filteredProjects.length === 1 ? a.resultSingular : a.resultPlural}
            </p>
            <div className="section-rule" />
          </div>

          {hasActiveFilters && (
            <div className="archive-active-filters" aria-label={a.activeFiltersAria}>
              {activeFilters.map(({ key, label, value }) => (
                <button
                  type="button"
                  key={`${key}-${value}`}
                  onClick={() => handleFilterChange(key, value)}
                  aria-label={`${a.removeFilterPrefix} ${label}: ${formatOptionLabel(key, value)}`}
                >
                  <span className="archive-active-filters__key">{label}:</span>{' '}
                  <span>{formatOptionLabel(key, value)}</span>{' '}
                  <span className="archive-active-filters__x" aria-hidden="true">×</span>
                </button>
              ))}
              {query.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={`${a.clearSearchChipPrefix} ${query.trim()}`}
                >
                  <span className="archive-active-filters__key">{a.searchChipKey}</span>{' '}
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
                  {a.clearAll}
                </button>
              )}
            </div>
          )}

          <div className={`archive-projects archive-projects--${view}`}>
            {filteredProjects.map((project, index) => (
              <ProjectPreview
                key={project.slug}
                project={project}
                locale={locale}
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
              <h2>{a.emptyHeading}</h2>
              <button type="button" className="text-link" onClick={clearFilters}>{a.emptyCta}</button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
