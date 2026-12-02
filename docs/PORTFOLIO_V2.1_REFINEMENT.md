# Portfolio V2.1 — Refinamento Editorial, Integridade de Mídias e Qualidade de UI

- **Branch de trabalho:** `feat/portfolio-v2.1-editorial-refinement`
- **Escopo:** Correções prioritárias P0–P4 preservando integralmente a identidade visual aprovada (temas Architectural Paper e Graphite, navbar, indicador contextual de leitura, índice `⌘K` e integração estética com o GeoGenViewer).

## Problemas identificados e causas técnicas

| Prioridade | Problema observado | Causa técnica no código | Correção implementada |
| --- | --- | --- | --- |
| **P0** | Vídeo `Postal Mail` aparentava recorte e perdia controles | `final_07.mp4` é vertical (`1600×3200`, `1:2`), mas usava o poster horizontal `1.png` (`1600×1016`). Sem `min-height: 0` / `max-height: 100%`, o `<video>` expandia para `840px` dentro de `.atlas-media` (`684px`) e tinha os `156px` inferiores (base da imagem + controles) cortados por `overflow: hidden`. No mobile, `.atlas-media--video` impunha `aspect-ratio: 16 / 9`. | Metadados intrínsecos no item de galeria, poster/miniatura corrigidos para `2.png` (`1600×3200`), novo componente `EditorialVideoPlayer` com `object-fit: contain`, controle central inicial, barra inferior discreta alinhada ao GeoGenViewer e suporte a teclado/toque/tela cheia. |
| **P0** | Imagem de abertura de `Log Paper House` (e axonometria de `Escola Transitória`) recortada | `.case-hero__media` impunha altura fixa (`min(69vh, 860px)`) com `object-fit: cover !important`, cortando o topo da cobertura e a base de engradados da maquete (`test_2.png`). | Metadados opcionais `heroMedia` em `lib/projects.js` e helper `getProjectHeroMedia`; `.case-hero__media` agora calcula largura/proporção a partir de `--hero-aspect` e `--hero-ratio` com `object-fit: contain` e superfícies dedicadas (`model`, `mat`, `paper`, `studio`, `dark`). |
| **P0** | Acesso direto / alternância por `#galeria-XX` e proporção de capturas | `ProjectGallery` não escutava `hashchange` e o regex de mídia técnica não capturava `"Axométrica"`; capturas `16:10` do GeoGenViewer estavam em containers `16:9`. | Listener `hashchange` + scroll alinhado abaixo da navbar fixa, detecção explícita por `mediaKind`, miniaturas de vídeo com preview real + selo `VID`, e containers `16 / 10` em `built-ins.css` e `home.css`. |
| **P1** | Seção de contexto de `Objetos 3D` com texto gigante (`54.72px`) e coluna de `875px` ao lado de `238px` | `.case-intro__lead h2` aplicava escala display (`clamp(2.1rem, 3.8vw, 4.3rem)`) indiscriminadamente ao campo `project.description` em todos os projetos. | Nova escala tipográfica semântica em `tokens.css` (fórmulas `clamp(rem + vw)` conforme WCAG 1.4.4) e `getProjectContextLayout` com 3 layouts adaptativos (`paired-prose`, `editorial-stack`, `editorial-split`) sem alterar os textos autorais. |
| **P2** | Seção `Contato direto` com valores desalinhados (`+31px` nas linhas 03/04), setas encostadas na borda direita e hover abrupto | `grid-template-columns` usava `auto` na 4ª coluna (alterando a largura da 2ª coluna conforme a presença do botão de copiar) e `.contact-row` não possuía `padding-inline`. | Grid unificado de 4 colunas com trilha fixa de ações à direita, `padding-inline` simétrico, filete lateral de acento no hover, caixa direcional `↗` consistente em todas as linhas (`edgeGap: 26px`) e `CopyAction` com confirmação visual inline sem toasts excessivos. |
| **P3/P4** | Regressão do header em `>=1920px`, animação de layout no hover de certificados e oscilação do indicador de leitura | `@media (min-width: 1920px)` sobrescrevia `.site-brand__name` e o estado ativo de `.site-nav__link`; `.certificate-row` animava `padding-inline`; `IntersectionObserver` podia oscilar em pequenas rolagens. | Correção das regras em `globals.css`, remoção da animação de `padding-inline` em `sobre.css`, `scroll-margin-top` global em `[data-atlas-section]` e cálculo determinístico por linha de leitura no scroll em projetos e built-ins. |

## Capturas comparativas (`1440×900` e `390×844`)

| Caso auditado | Antes | Depois (Escuro) | Depois (Claro) |
| --- | --- | --- | --- |
| Objetos 3D · Contexto | [Antes](screenshots/v2.1/before-01-objetos-3d-context.png) | [Depois](screenshots/v2.1/after-01-objetos-3d-context-dark.png) | [Depois](screenshots/v2.1/after-01-objetos-3d-context-light.png) |
| Postal Mail · Vídeo (`#galeria-06`) | [Antes](screenshots/v2.1/before-02-postal-mail-video.png) | [Depois](screenshots/v2.1/after-02-postal-mail-video-dark.png) · [Em reprodução](screenshots/v2.1/after-02b-postal-mail-playing-dark.png) | [Depois](screenshots/v2.1/after-02-postal-mail-video-light.png) |
| Log Paper House · Abertura | [Antes](screenshots/v2.1/before-03-log-paper-house-hero.png) | [Depois](screenshots/v2.1/after-03-log-paper-house-hero-dark.png) | [Depois](screenshots/v2.1/after-03-log-paper-house-hero-light.png) |
| Contato direto · Alinhamento e hover | [Antes](screenshots/v2.1/before-04-contato-direct.png) | [Depois](screenshots/v2.1/after-04-contato-direct-dark.png) | [Depois](screenshots/v2.1/after-04-contato-direct-light.png) |

Provas complementares: [Axonometria Lelé](screenshots/v2.1/after-05-escola-lele-hero-dark.png) · [Desenhos vertical](screenshots/v2.1/after-06-desenhos-portrait-light.png) · [Mobile 390px Vídeo](screenshots/v2.1/after-07-mobile-390-postal-mail-video.png) · [Mobile 390px Contato](screenshots/v2.1/after-08-mobile-390-contato.png)

## Validação executada

- **Matriz responsiva:** 77 verificações automatizadas em Chrome headless (`2560×1440`, `1920×1080`, `1440×900`, `1366×768`, `1024×768`, `768×1024`, `390×844` × 11 rotas principais) com 0 falhas de overflow horizontal, 0 recortes de título/header e `0px` de desvio entre valores das 4 linhas de `Contato direto`.
- **Interações:** Reprodução real do vídeo por clique (`paused: false`, avanço de tempo verificado), troca de item por `hashchange` (`#galeria-06` → `#galeria-01`), atualização determinística do indicador de leitura (`01 Abertura` → `04 Contato`), abertura do índice rápido (`⌘K`) e menu de tema.
- **Qualidade técnica:** `npm run lint` (0 avisos) e `npm run build` (28 rotas geradas com sucesso).
