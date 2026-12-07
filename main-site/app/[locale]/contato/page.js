import '@/styles/contato.css'
import CopyAction from '@/components/copy-action'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { pageMetadata, site } from '@/lib/site'

export async function generateMetadata({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  return pageMetadata({
    title: dict.contact.metaTitle,
    description: dict.contact.metaDescription,
    path: '/contato',
    locale,
  })
}

export default async function Contato({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  const c = dict.contact

  const contactLinks = [
    {
      index: '01',
      label: c.channels.email,
      value: site.email,
      href: `mailto:${site.email}`,
      copyLabel: c.copyEmailLabel,
      toastTitle: c.copyEmailToast,
      isEmail: true,
    },
    {
      index: '02',
      label: c.channels.phone,
      value: '(11) 91774-4243',
      href: 'tel:+5511917744243',
      copyLabel: c.copyPhoneLabel,
      toastTitle: c.copyPhoneToast,
    },
    {
      index: '03',
      label: c.channels.instagram,
      value: '@inf_bragga',
      href: site.instagram,
    },
    {
      index: '04',
      label: c.channels.linkedin,
      value: '/in/fe-braga-arq',
      href: site.linkedin,
    },
  ]

  return (
    <main id="conteudo" className="contact-page">
      <section className="contact-hero site-grid grid-12">
        <span className="contact-hero__index technical-label technical-label--blue section-index">
          {c.heroEyebrow}
        </span>
        <div className="contact-hero__title">
          <h1>{c.heroTitleLines[0]}<br />{c.heroTitleLines[1]}</h1>
        </div>
        <div className="contact-hero__intro">
          <p>{c.heroIntro}</p>
        </div>
        <div className="contact-hero__email-wrap">
          <a className="contact-hero__email" href={`mailto:${site.email}`}>
            <span className="contact-hero__email-text">{site.email}</span>
            <span className="contact-hero__arrow" aria-hidden="true">↗</span>
          </a>
          <div className="copy-inline-group">
            <CopyAction
              value={site.email}
              label={c.copyEmailLabel}
              toastTitle={c.copyEmailToast}
            />
            <CopyAction
              value="(11) 91774-4243"
              label={c.copyPhoneLabel}
              toastTitle={c.copyPhoneToast}
            />
          </div>
        </div>
      </section>

      <section className="contact-index site-grid" aria-labelledby="contact-index-title">
        <header className="contact-section-title grid-12">
          <span className="technical-label section-index">{c.channelsEyebrow}</span>
          <h2 id="contact-index-title">{c.channelsTitle}</h2>
        </header>

        <div className="contact-list">
          {contactLinks.map((item) => {
            const isExternal = item.href.startsWith('http')
            return (
              <div className="contact-row" key={item.index}>
                <span className="contact-row__index technical-label technical-label--blue">{item.index}</span>
                <span className="contact-row__label technical-label">{item.label}</span>
                <a
                  className="contact-row__link"
                  href={item.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                >
                  <strong className={`contact-row__value ${item.isEmail ? 'contact-row__value--email' : ''}`.trim()}>
                    {item.value}
                  </strong>
                </a>
                <div className="contact-row__actions">
                  {item.copyLabel && (
                    <CopyAction
                      value={item.value}
                      label={item.copyLabel}
                      toastTitle={item.toastTitle}
                    />
                  )}
                  <span className="contact-row__open" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square">
                      <path d="M7 17L17 7" />
                      <path d="M9 7H17V15" />
                    </svg>
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="contact-location site-grid grid-12">
        <span className="technical-label section-index">{c.locationEyebrow}</span>
        <div className="contact-location__places">
          <span>Uberlândia — MG</span>
          <span>São Paulo — SP</span>
        </div>
        <span className="contact-location__coordinate technical-label">18°55′S / 48°16′W<br />23°33′S / 46°38′W</span>
      </section>
    </main>
  )
}
