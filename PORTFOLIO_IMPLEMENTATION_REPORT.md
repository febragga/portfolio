# PORTFOLIO — Implementation Report

**Section:** Portfólio (`/portfolio`, `/en/portfolio`, `/fr/portfolio`)  
**Branch:** `feat/05-portfolio-editorial`  
**Date:** December 14, 2026  
**Repository:** `main-site/` (Next.js 16.3.2 App Router · React 19.2.4 · Swiss Architectural Editorial CSS)

---

## 1. Arquitetura Implementada

A nova seção **Portfólio** transforma o acervo de projetos existente (`main-site/lib/projects.js` + `main-site/lib/i18n/projects-i18n.js`) em uma monografia digital contínua, cronológica e responsiva — sem duplicar textos, mídias ou metadados.

A implementação separa estritamente:

1. **Camada de Dados & Engine Editorial (`main-site/lib/portfolio/`):** JavaScript puro (ES Modules, zero acoplamento ao React), responsável por adaptar o acervo, aplicar curadoria opcional, agrupar capítulos automaticamente, selecionar layouts determinísticos e gerar o documento intermediário `PortfolioDocument` e as lâminas de `Spread Mode`.
2. **Camada de Apresentação Editorial (`main-site/app/components/portfolio/`):** Biblioteca modular de componentes React que consomem `PortfolioDocument`, cobrindo Capa, Sumário (inline e drawer), Capítulos, Layouts A–J, Modo Leitura, Modo Revista (Spread Mode), Navegação Editorial, Lightbox com Zoom/Pan e Colofão.
3. **Camada de Rota, SEO & Social (`main-site/app/[locale]/portfolio/`):** Server Component com geração estática (SSG) para `pt`, `en` e `fr`, metadados `hreflang`, JSON-LD (`CollectionPage` + `CreativeWorkSeries`) e imagens OpenGraph/Twitter dinâmicas.
4. **Camada de Grid & Impressão (`main-site/styles/portfolio.css`):** Sistema de grid editorial responsivo (12 colunas desktop / 8 tablet / 4 mobile), tokens editoriais, suporte integral a Light/Dark Mode e print stylesheet A4 paisagem preparada para exportação em PDF.

---

## 2. Fluxo de Dados (Single Source of Truth)

```text
Existing Projects Database
(main-site/lib/projects.js + lib/i18n/projects-i18n.js)
          │
          ▼
Project Editorial Adapter
(lib/portfolio/engine/project-adapter.js)
  • Filtra rascunhos, privados e não publicados
  • Interpreta ano sem inventar datas
  • Classifica mídias (render, photo, plan, section, axonometric, diagram, drawing, video, pdf)
  • Remove duplicatas (hero repetido na galeria) preservando metadados mais ricos
          │
          ▼
Editorial Overrides Resolver
(lib/portfolio/engine/editorial-resolver.js + config/editorial-overrides.js)
  • Aplica curadoria opcional sem mutar o banco original
  • enabled, featured, order, layoutPreset, heroImage, imageOrder, excludedImages, introduction, sections
          │
          ▼
Chapter Builder
(lib/portfolio/engine/chapter-builder.js)
  • Agrupa automaticamente por ano (mais recentes primeiro)
  • Isola explicitamente projetos sem ano em capítulo "Acervo" (#archive)
  • Estratégia extensível para modos futuros (projectType, category)
          │
          ▼
Portfolio Composition Engine & Layout Selector
(lib/portfolio/engine/composition-engine.js + layout-selector.js)
  • Seleciona e combina Layouts A–J deterministicamente (FNV-1a hash + controle de ritmo)
  • Gera o documento intermediário único: PortfolioDocument
          │
     ┌────┴──────────────────────┐
     ▼                           ▼
Reading Mode                Spread Builder → Spread Mode
(navegação vertical)        (lâminas duplas horizontais)
                                 │
                                 ▼
                      Print / PDF Stylesheet (A4 landscape)
```

---

## 3. Arquivos Criados e Modificados

### Criados — Engine & Contratos (`main-site/lib/portfolio/`)
- `main-site/lib/portfolio/types.js` — Contratos JSDoc (`PortfolioDocument`, `PortfolioChapter`, `PortfolioProject`, `EditorialBlock`, `EditorialMediaAsset`, `PortfolioEditorialConfig`) e constantes de layouts/mídias.
- `main-site/lib/portfolio/config/editorial-overrides.js` — Registro opcional de curadoria manual por `slug`.
- `main-site/lib/portfolio/engine/project-adapter.js` — Adaptador Single Source of Truth, elegibilidade pública, parser de ano, inferência semântica de `mediaKind`, deduplicação de mídia e segmentação de parágrafos.
- `main-site/lib/portfolio/engine/editorial-resolver.js` — Fusão não destrutiva de overrides editoriais e resolução multilíngue (`LocalizedText`).
- `main-site/lib/portfolio/engine/chapter-builder.js` — Agrupamento cronológico dinâmico, ordenação intra-capítulo e suporte a modos futuros (`projectType`, `category`).
- `main-site/lib/portfolio/engine/layout-selector.js` — Regras determinísticas de seleção de layouts, variação de hero, pareamento de dípticos por aspect ratio, alternância lateral e proteção de desenhos panorâmicos/técnicos.
- `main-site/lib/portfolio/engine/composition-engine.js` — Geração de `PortfolioDocument` (metadata, cover, tableOfContents, chapters, colophon, lightboxIndex).
- `main-site/lib/portfolio/engine/spread-builder.js` — Derivação das páginas duplas (`buildSpreadsFromDocument`) e resolução de âncoras (`findSpreadIndexByAnchor`) a partir do mesmo `PortfolioDocument`.
- `main-site/lib/portfolio/index.js` — Ponto de entrada público da engine.

### Criados — Componentes Editoriais (`main-site/app/components/portfolio/`)
- `portfolio-media-plate.jsx` — Renderizador de pranchas (imagem, vídeo, PDF) com proteção geométrica de desenhos técnicos (`object-fit: contain`, superfície `--media-mat`), prioridade LCP apenas na capa e gatilho do lightbox.
- `cover/portfolio-cover.jsx` — Capa de monografia arquitetônica com intervalo cronológico e edição calculados automaticamente.
- `index/portfolio-toc.jsx` — Sumário editorial inline gerado automaticamente.
- `index/portfolio-index-drawer.jsx` — Drawer lateral de sumário construído com `@base-ui/react/dialog`.
- `chapters/chapter-divider.jsx` — **Layout I** — Abertura monumental de capítulo anual / acervo contínuo.
- `editorial-layouts/hero-spread.jsx` — **Layout A** — Abertura dominante de projeto (`full-bleed`, `framed-plate`, `technical-plate`, `editorial-split`).
- `editorial-layouts/project-introduction.jsx` — **Layout B** — Introdução assimétrica, narrativa e ficha técnica.
- `editorial-layouts/diptych-block.jsx` — **Layout C** — Dípticos (`balanced`, `asymmetric-left`, `asymmetric-right`, `vertical-stack`).
- `editorial-layouts/technical-documentation.jsx` — **Layout D** — Pranchas técnicas sem recorte + cartões de documentos PDF.
- `editorial-layouts/full-bleed-block.jsx` — **Layout E** — Imagem imersiva full-width ou player de vídeo editorial.
- `editorial-layouts/editorial-grid-block.jsx` — **Layout F** — Grids editoriais (`lead-plus-pair`, `triptych`, `quad-folio`).
- `editorial-layouts/text-image-block.jsx` — **Layout G** — Texto e imagem com alternância lateral.
- `editorial-layouts/process-research-block.jsx` — **Layout H** — Diagramas, simulações e pesquisa com numeração `FIG.`.
- `editorial-layouts/project-closing.jsx` — **Layout J** — Encerramento discreto com cópia de deep link e link “Ver projeto completo”.
- `editorial-layouts/editorial-block-renderer.jsx` — Dispatcher puro para os Layouts A–J.
- `colophon/portfolio-colophon.jsx` — Colofão de encerramento editorial.
- `navigation/editorial-toolbar.jsx` — Barra editorial discreta (Sumário, ano/projeto ativo, barra de progresso, Leitura/Revista, Imersivo, Imprimir).
- `lightbox/portfolio-lightbox.jsx` — Inspetor em alta resolução com zoom 100%–500% (scroll, pinça, duplo clique, `+/-`/`0`), pan sem re-renders por frame, tela cheia nativa e navegação por teclado.
- `reader/reading-mode.jsx` — Modo principal de leitura vertical contínua com `content-visibility: auto` em capítulos abaixo da dobra.
- `reader/spread-mode.jsx` — Modo revista horizontal com fólios, navegação por setas/botões, preloading seletivo da próxima lâmina e transição composta única (Framer Motion respeitando `prefers-reduced-motion`).
- `reader/portfolio-experience.jsx` — Orquestrador unificado com preservação de posição lógica entre modos, deep links e modo imersivo.
- `hooks/use-portfolio-navigation.js` — Rastreamento de leitura, sincronização de hash (`#2026`, `#2026-slug`) e detecção de viewport para Spread Mode.

### Criados — Rota, Estilo, Testes e Documentação
- `main-site/app/[locale]/portfolio/page.js`
- `main-site/app/[locale]/portfolio/opengraph-image.js`
- `main-site/app/[locale]/portfolio/twitter-image.js`
- `main-site/styles/portfolio.css`
- `main-site/tests/portfolio-engine.test.mjs`
- `PORTFOLIO_IMPLEMENTATION_REPORT.md`
- `PORTFOLIO_EDITORIAL_GUIDE.md`

### Modificados — Integração sem Regressões
- `main-site/app/components/site-header.jsx` — Adicionada entrada `05 Portfólio` (`/portfolio`).
- `main-site/app/components/site-footer.jsx` — Adicionado link `Portfólio`.
- `main-site/app/components/command-palette.jsx` — Adicionada entrada `05 Portfólio` na navegação rápida (`⌘K`).
- `main-site/app/sitemap.js` — Adicionada rota `/portfolio` nos três idiomas (`pt`, `en`, `fr`).
- `main-site/lib/i18n/dictionaries/{pt,en,fr}.js` — Traduções integrais da interface editorial, navegação, OG e colofão.
- `main-site/lib/i18n/index.js` — Extensões explícitas `.js` nos imports internos para compatibilidade nativa com Node ESM.
- `main-site/styles/ui-system.css` — Ajuste responsivo da barra de navegação para acomodar 5 links confortavelmente de 360px a 2560px+.
- `main-site/package.json` — Adicionado script `"test": "node --test tests/*.test.mjs"`.

---

## 4. Contratos de Dados

O contrato intermediário principal gerado por `buildPortfolioDocument()` é:

```js
PortfolioDocument {
  metadata: {
    title, author, discipline, locale, groupingMode,
    earliestYear, latestYear, chronologicalRange, editionLabel,
    totalChapters, datedChapters, totalProjects, totalPlates, totalTechnicalDrawings
  },
  cover: EditorialBlock[],
  tableOfContents: TocChapter[],
  chapters: PortfolioChapter[], // { id, anchorId, indexLabel, year, isUndated, dividerBlock, projects }
  colophon: EditorialBlock[],
  lightboxIndex: EditorialMediaAsset[]
}
```

Tanto `ReadingMode` quanto `SpreadMode` consomem exatamente este objeto, garantindo paridade completa de conteúdo, tradução e deep links.

---

## 5. Regras de Composição Editorial e Biblioteca de Layouts (A–J)

| Layout | Identificador | Uso Editorial | Regra de Seleção |
| :--- | :--- | :--- | :--- |
| **A** | `hero-spread` | Abertura dominante do projeto | Variantes `technical-plate` (se desenho/modelo), `editorial-split` (se retrato), ou alternância determinística entre `full-bleed` e `framed-plate`. |
| **B** | `project-introduction` | Lead, narrativa e ficha técnica | Emitido quando há texto ou ausência de hero; pode incluir prancha acompanhante se o projeto possuir excedente visual. |
| **C** | `diptych` | Par de imagens relacionadas | Escolhe `vertical-stack` para pares panorâmicos, `balanced` para técnicos/similares e `asymmetric-left`/`right` conforme proporção. |
| **D** | `technical-documentation` | Plantas, cortes, elevações, axonometrias e PDFs | Sempre `object-fit: contain` em superfície `--media-mat`; desenhos panorâmicos recebem `single-plate` para preservar legibilidade. |
| **E** | `full-bleed` | Prancha imersiva ou vídeo | Usado para renders/fotos horizontais de destaque ou vídeos (`EditorialVideoPlayer`), nunca recortando desenhos técnicos. |
| **F** | `editorial-grid` | 3 ou 4 imagens em ritmo suíço | `lead-plus-pair`, `triptych` ou `quad-folio` conforme quantidade, retratos e seed determinístico. |
| **G** | `text-image` | Narrativa estendida + imagem | Alterna `image-right` e `image-left` entre projetos consecutivos. |
| **H** | `process-research` | Diagramas, simulações, scripts | Agrupa estudos conceituais e simulações com legenda numerada (`FIG. 01+`). |
| **I** | `chapter-divider` | Abertura anual / acervo | Numeração dinâmica (`01`, `02`, ...), ano monumental e manifesto clicável do capítulo. |
| **J** | `project-closing` | Encerramento de projeto | Código de arquivo (`PRJ—XX`), contagem de pranchas/PDFs, cópia de deep link e link “Ver projeto completo”. |

---

## 6. Procedimento para Adicionar um Novo Projeto

1. Adicione o projeto normalmente ao array `projects` em `main-site/lib/projects.js` (e suas traduções opcionais em `main-site/lib/i18n/projects-i18n.js`).
2. Nenhuma modificação na engine do Portfólio é necessária:
   - Se o `year` já existir, o projeto entra automaticamente no capítulo daquele ano.
   - Se o `year` for novo (ex.: `2027`), um novo capítulo é criado e numerado automaticamente, atualizando o intervalo cronológico na capa e no colofão.
   - Se não houver `year`, o projeto entra explicitamente no capítulo de acervo contínuo (`#archive`).
   - Projetos com `published: false`, `draft: true`, `private: true` ou `status: 'rascunho'` são omitidos automaticamente.

Para curadoria manual opcional, consulte `PORTFOLIO_EDITORIAL_GUIDE.md`.

---

## 7. Testes e Validações Executados

### Testes Automatizados (`npm test` — `node --test tests/*.test.mjs`)
**Resultado:** 13/13 testes aprovados (3 suítes, 0 falhas).
- Ingestão completa dos 13 projetos reais do banco `lib/projects.js` (4 capítulos: `2026`, `2025`, `2024`, `archive`; 58 pranchas únicas; 29 desenhos técnicos; 66 lâminas no Spread Mode).
- Determinismo absoluto entre execuções sucessivas.
- Inclusão simulada de projeto em ano existente (`2026`) e anos inéditos (`2027` e `2022`).
- Projeto com apenas 1 imagem (`minimal` preset).
- Projeto com 12 imagens de proporções mistas.
- Projeto sem descrição e sem conteúdo (zero texto inventado, ficha técnica preservada).
- Projeto sem data (`null`, `'-'`, `'–'`).
- Projeto exclusivamente técnico (zero `full-bleed` com corte).
- Curadoria manual (`presentationMode: 'curated'`, `heroImage`, `excludedImages`, `introduction` multilíngue), exclusão (`enabled: false`) e filtragem de não publicados (`draft`, `private`, `published: false`).
- Paridade estrutural em PT, EN e FR.
- Derivação do Spread Mode e resolução de deep links (`#2026`, `#2026-matriz`, `#colophon`).
- Modos futuros de agrupamento (`projectType`, `category`).

### Lint & Build
- `npm run lint` (`eslint app next.config.js eslint.config.mjs --max-warnings=0`): **0 erros, 0 avisos**.
- `npx eslint lib/portfolio tests --max-warnings=0`: **0 erros, 0 avisos**.
- `npm run build` (`next build --webpack`): **Sucesso**, gerando estaticamente `/pt/portfolio`, `/en/portfolio` e `/fr/portfolio` + rotas de OpenGraph/Twitter.

### QA Visual e Interativo em Navegador (`http://localhost:3099`)
- Desktop `1440×900`: Capa, Sumário, Capítulo 2026, Layouts A–J, Zero erros de console, 59/59 imagens renderizadas.
- Navegação editorial: Drawer de Sumário, salto por âncora (`#2026-biblioteca-aml`), alternância Reading ↔ Spread Mode preservando a posição exata (`Lâmina 11/66`, `Fólio 021 / 022`), setas do teclado (`←`/`→`).
- Lightbox: abertura de desenho técnico, zoom interativo (`100%` → `182%`), fechamento por `Esc`.
- Temas Light e Dark: contraste preservado e pranchas técnicas mantidas sem inversão de cores.
- Deep links & idiomas: `/portfolio#2025`, `/en/portfolio`, `/fr/portfolio` validados com HTTP `200`.
- Mobile `390×844`: 0 overflow horizontal, cabeçalho de 5 itens em linha limpa, reflow editorial em coluna única, Spread Mode oculto em telas estreitas.
- Regressão: `/projetos` (13 projetos) e `/built-ins` (AKG & AKS) operando normalmente.

---

## 8. Limitações Conhecidas e Recomendações Futuras

1. **Exportação PDF Nativa vs. PDF Editorial Server-Side:** A versão atual inclui um `@media print` em A4 paisagem que permite salvar o portfólio completo em PDF pelo navegador. Para seleção granular de capítulos/projetos e controle tipográfico de sangria CMYK/paginação impressa, recomenda-se futuramente um gerador dedicado (Playwright/Puppeteer ou React-PDF) consumindo diretamente o `PortfolioDocument` já desacoplado.
2. **Seletor de Modo de Agrupamento na UI:** A engine (`chapter-builder.js`) já suporta `chronological`, `projectType` e `category`. Em uma versão futura, pode-se expor um controle discreto no Sumário para alternar entre organização cronológica e temática sem refatorar a arquitetura.
3. **Metadados de Escala e Equipe:** O adaptador já lê campos opcionais `subtitle`, `author`/`role`, `collaboration`/`collaborators` e `publishedAt`/`completedAt` quando forem adicionados aos projetos em `lib/projects.js`.
