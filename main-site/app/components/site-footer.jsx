import Link from 'next/link'
import { getDictionary, localizePath } from '@/lib/i18n'
import { site } from '@/lib/site'

export default function SiteFooter({ locale }) {
  const dictionary = getDictionary(locale)

  return (
    <footer className="site-footer">
      <div className="site-grid grid-12 site-footer__grid">
        <div className="site-footer__brand">
          <span className="author-signature site-footer__signature" role="img" aria-label="Fernando Braga" />
          <span className="technical-label">{dictionary.footer.tagline}</span>
        </div>

        <div className="site-footer__meta technical-label">
          <span>Uberlândia — MG</span>
          <span>São Paulo — SP</span>
          <span>© {new Date().getFullYear()}</span>
        </div>

        <div className="site-footer__links">
          <Link className="site-footer__link" href={localizePath(locale, '/projetos')}>
            {dictionary.footer.links.projetos}
          </Link>
          <Link className="site-footer__link" href={localizePath(locale, '/sobre')}>
            {dictionary.footer.links.sobre}
          </Link>
          <Link className="site-footer__link" href={localizePath(locale, '/contato')}>
            {dictionary.footer.links.contato}
          </Link>
          <Link className="site-footer__link" href={localizePath(locale, '/built-ins')}>
            {dictionary.footer.links.builtIns}
          </Link>
          <Link className="site-footer__link" href={localizePath(locale, '/portfolio')}>
            {dictionary.footer.links.portfolio}
          </Link>
          <a className="site-footer__link" href={`mailto:${site.email}`}>
            {dictionary.footer.links.email}
          </a>
          <a className="site-footer__link" href={site.instagram} target="_blank" rel="noreferrer">
            {dictionary.footer.links.instagram}
          </a>
        </div>
      </div>
    </footer>
  )
}
