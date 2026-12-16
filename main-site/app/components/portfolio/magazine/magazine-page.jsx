import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'
import { site } from '@/lib/site'
import { localizePath } from '@/lib/i18n'

function Facts({ items }) {
  return <dl className="mg-facts">{items?.map(({ key, label, value }) =>
    <div key={key || label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}

function Manifest({ groups, onNavigate, chapterOnly = false }) {
  return <div className="mg-list">
    {groups.map(group => <div key={group.anchorId}>
      {!chapterOnly && <button className="mg-year" onClick={() => onNavigate(group.anchorId)}>
        <small>{group.indexLabel}</small><span>{group.label}</span><small>{group.folio}</small>
      </button>}
      {group.projects.map((item, i) => <button key={item.anchorId} onClick={() => onNavigate(item.anchorId)}>
        <small>{String(item.chapterProjectIndex || i + 1).padStart(2, '0')}</small>
        <span>{item.title}</span><small>{item.folio || '↗'}</small>
      </button>)}
    </div>)}
  </div>
}

function Frame({ page, spread, publication, onNavigate, onInspect }) {
  const { locale, dictionary } = useLocale()
  const p = dictionary.portfolio
  const c = p.colophon
  const { metadata: meta } = publication
  const { project, block, chapter } = spread
  const { frame, assets } = page
  const plate = asset => <PortfolioMediaPlate key={asset.id} asset={asset} eager
    showActionBadge={false} showCaption={!page.fullBleed && spread.kind !== 'cover'}
    fitOverride={page.fullBleed || spread.kind === 'cover' ? 'cover' : 'contain'} onInspect={onInspect} />
  switch (frame.role) {
    case 'cover':
      return <>
        <div className="mg-byline"><span className="author-signature" aria-hidden="true" />
          <div>{meta.author}<small>{meta.discipline}</small></div>
        </div>
        <div><h1>{meta.title}</h1><p className="mg-deck">{p.coverSubtitle}</p></div>
        <div className="mg-stats">{[[meta.totalChapters, p.tocChaptersLabel], [meta.totalProjects, p.tocProjectsLabel],
          [meta.totalPlates, p.tocPlatesLabel]].map(([value, label]) =>
          <div key={label}><small>{label}</small>{String(value).padStart(2, '0')}</div>)}</div>
        <button className="mg-start" onClick={() => onNavigate('index')}>{p.coverStartReading} →</button>
      </>
    case 'index':
      return <>
        <h2>{page.side === 'left' ? p.tocTitle : meta.chronologicalRange}</h2>
        {frame.chapters.length ? <Manifest groups={frame.chapters} onNavigate={onNavigate} /> : <p>{p.tocSubtitle}</p>}
      </>
    case 'chapter':
      return <div>
        <h2>{chapter.label}</h2>{chapter.isUndated && <p>{p.undatedChapterNote}</p>}</div>
    case 'manifest':
      return <><h2>{chapter.title}</h2><Manifest chapterOnly groups={[{ ...chapter, projects: frame.projects }]} onNavigate={onNavigate} /></>
    case 'opening':
      return <>
        <small>{block.eyebrow}</small>
        <h2 className="pf-hero__title">{block.title || project.title}</h2>
        {block.subtitle && <p>{block.subtitle}</p>}
        {frame.text.map((text, i) => <p key={i}>{text}</p>)}
        {frame.specs.length > 0 && <Facts items={frame.specs} />}
        <small>{project.location}</small>
      </>
    case 'facts':
      return <><h2>{block.title || block.eyebrow || project.title}</h2>
        <Facts items={frame.specs} />{assets.map(plate)}</>
    case 'prose':
      return <>
        {block.title && !frame.continued && <h2>{block.title}</h2>}
        {frame.specs?.length > 0 && <Facts items={frame.specs} />}
        {frame.text?.map((text, i) => <p key={i}>{text}</p>)}
        {block.caption && <small>{block.caption}</small>}
      </>
    case 'legend':
      return <><small>{block.eyebrow || p.sections.plates}</small>
        <h2>{frame.subject?.caption || frame.subject?.title || project.title}</h2>
        <small>{p.mediaKinds[frame.subject?.mediaKind]} · {project.location || project.yearLabel}</small></>
    case 'panorama':
      return <div className="mg-panorama">{plate(assets[0])}</div>
    case 'plate':
      return assets.length ? assets.map(plate) : <h2>{project?.title || meta.author}</h2>
    case 'colophon':
      return <><h2>{c.title}</h2><p className="mg-deck">{c.statement}</p>
        <span className="author-signature" role="img" aria-label={meta.author} />
        <button className="mg-start" onClick={() => onNavigate('cover')}>{c.backToTop} ↑</button></>
    case 'credits':
      return <><Facts items={[
        { label: c.authorLabel, value: c.authorValue },
        { label: c.affiliationLabel, value: c.affiliationValue },
        { label: c.locationsLabel, value: c.locationsValue },
        { label: c.editionLabel, value: meta.editionLabel + ' · ' + meta.chronologicalRange },
        { label: c.typographyLabel, value: c.typographyValue },
        { label: c.websiteLabel, value: <a href={site.url}>fernandobragaportfolio.com.br</a> },
        { label: c.contactLabel, value: <a href={'mailto:' + site.email}>{site.email}</a> },
      ]} /><a href={localizePath(locale, '/projetos')}>{c.exploreArchive} ↗</a></>
  }
}

export default function MagazinePage({ page, spread, publication, onNavigate, onInspect }) {
  const p = useLocale().dictionary.portfolio
  const { metadata: meta } = publication
  const cover = spread.kind === 'cover'
  const right = page.side === 'right'
  const title = cover ? (right ? p.coverFeaturedPlateLabel : p.coverEyebrow)
    : spread.projectTitle || p.toolbar[spread.kind + 'Label'] || spread.chapter?.dividerBlock.eyebrow
  const closing = right && spread.closingBlock
  const label = cover ? publication.cover[0].meta.coverProjectTitle : spread.chapterLabel
  return <article className={'mg-page mg-' + page.side} data-role={page.frame.role}
    data-page={page.number} aria-label={p.spread.pageLabel + ' ' + page.number}>
    {!page.fullBleed && <header><small>{title}</small><small>{cover ? meta.editionLabel : label}</small></header>}
    <div className="mg-content">
      <Frame {...{ page, spread, publication, onNavigate, onInspect }} />
    </div>
    <footer>
      <small>{closing ? <a href={spread.project.sourceUrl}>{p.viewFullProject} ↗</a>
        : cover && right && label ? <button onClick={() => onNavigate(publication.cover[0].meta.coverProjectAnchor)}>{label} ↗</button>
          : cover ? meta.chronologicalRange : meta.author}</small>
      <small>{String(page.number).padStart(3, '0')}</small>
    </footer>
  </article>
}
