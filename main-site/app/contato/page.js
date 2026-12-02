import '@/styles/contato.css'
import CopyAction from '@/components/copy-action'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Contato',
  description: 'Contato profissional de Fernando Braga para projetos, oportunidades e colaborações em arquitetura e representação.',
  path: '/contato',
})

const contactLinks = [
  {
    index: '01',
    label: 'E-mail',
    value: 'contato@fernandobragaportfolio.com.br',
    href: 'mailto:contato@fernandobragaportfolio.com.br',
    copyLabel: 'Copiar e-mail',
    toastTitle: 'E-mail copiado',
    isEmail: true,
  },
  {
    index: '02',
    label: 'Telefone',
    value: '(11) 91774-4243',
    href: 'tel:+5511917744243',
    copyLabel: 'Copiar telefone',
    toastTitle: 'Telefone copiado',
  },
  {
    index: '03',
    label: 'Instagram',
    value: '@inf_bragga',
    href: 'https://www.instagram.com/inf_bragga',
  },
  {
    index: '04',
    label: 'LinkedIn',
    value: '/in/fe-braga-arq',
    href: 'https://www.linkedin.com/in/fe-braga-arq',
  },
]

export default function Contato() {
  return (
    <main id="conteudo" className="contact-page">
      <section className="contact-hero site-grid grid-12">
        <span className="contact-hero__index technical-label technical-label--blue section-index">03 · Contato</span>
        <div className="contact-hero__title">
          <h1>Vamos<br />conversar.</h1>
        </div>
        <div className="contact-hero__intro">
          <p>Projetos, oportunidades, colaborações ou uma conversa sobre arquitetura e representação.</p>
        </div>
        <div className="contact-hero__email-wrap">
          <a className="contact-hero__email" href="mailto:contato@fernandobragaportfolio.com.br">
            <span className="contact-hero__email-text">contato@fernandobragaportfolio.com.br</span>
            <span className="contact-hero__arrow" aria-hidden="true">↗</span>
          </a>
          <div className="copy-inline-group">
            <CopyAction
              value="contato@fernandobragaportfolio.com.br"
              label="Copiar e-mail"
              toastTitle="E-mail copiado"
            />
            <CopyAction
              value="(11) 91774-4243"
              label="Copiar telefone"
              toastTitle="Telefone copiado"
            />
          </div>
        </div>
      </section>

      <section className="contact-index site-grid" aria-labelledby="contact-index-title">
        <header className="contact-section-title grid-12">
          <span className="technical-label section-index">01 · Canais</span>
          <h2 id="contact-index-title">Contato direto</h2>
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
        <span className="technical-label section-index">02 · Localização</span>
        <div className="contact-location__places">
          <span>Uberlândia — MG</span>
          <span>São Paulo — SP</span>
        </div>
        <span className="contact-location__coordinate technical-label">18°55′S / 48°16′W<br />23°33′S / 46°38′W</span>
      </section>
    </main>
  )
}
