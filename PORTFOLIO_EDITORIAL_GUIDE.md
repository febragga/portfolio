# PORTFOLIO — Editorial Curation Guide

Este manual explica como curar e ajustar a apresentação de qualquer projeto na revista digital `/portfolio` **sem modificar a engine nem duplicar conteúdo** do arquivo de projetos (`main-site/lib/projects.js`).

---

## 1. Princípio Fundamental: Automático por Padrão

Qualquer projeto publicado em `main-site/lib/projects.js` entra automaticamente no `/portfolio`:
- O capítulo anual é criado e numerado automaticamente a partir do campo `year`.
- Projetos sem ano (`'-'`, `'–'` ou vazio) vão automaticamente para o capítulo **Acervo** (`#archive`).
- Projetos com `published: false`, `draft: true`, `private: true` ou `status: 'rascunho'` nunca são publicados no Portfólio.
- A engine escolhe os layouts (Hero Spread, Introdução, Dípticos, Documentação Técnica, Full Bleed, Grid Editorial, Texto & Imagem, Processo & Pesquisa e Encerramento) com base nos tipos de mídia, proporções e extensão do texto.

Você só precisa editar o arquivo de curadoria quando quiser **intervir editorialmente** em um projeto específico.

---

## 2. Onde Configurar a Curadoria

Abra:

`main-site/lib/portfolio/config/editorial-overrides.js`

Cada entrada no objeto `PORTFOLIO_EDITORIAL_OVERRIDES` usa o `slug` exato do projeto como chave.

---

## 3. Referência Completa de Opções (`PortfolioEditorialConfig`)

```js
export const PORTFOLIO_EDITORIAL_OVERRIDES = {
  'meu-projeto-slug': {
    // 1. Visibilidade
    enabled: true, // defina como `false` para ocultar este projeto do Portfólio

    // 2. Destaque e ordenação dentro do capítulo anual
    featured: true, // destaca o projeto no sumário e favorece seleção para a capa
    order: 1,       // posição manual dentro do ano (menor número aparece primeiro)

    // 3. Modo de composição
    presentationMode: 'automatic', // 'automatic' (padrão) | 'curated'

    // 4. Preset editorial (usado no modo 'automatic')
    layoutPreset: 'standard', // 'standard' | 'photographic' | 'technical' | 'research' | 'minimal'

    // 5. Seleção e ordem de mídia (use o `id` do item na galeria ou o caminho `src`)
    heroImage: 'img-02',
    imageOrder: ['img-03', 'img-01', 'img-04'],
    excludedImages: ['img-05'],

    // 6. Introdução editorial alternativa (sem duplicar nem alterar `lib/projects.js`)
    introduction: {
      pt: 'Texto introdutório específico para a edição de revista.',
      en: 'Editorial introduction tailored for the magazine edition.',
      fr: 'Introduction éditoriale conçue pour la publication.',
    },

    // 7. Sequência manual completa (somente quando presentationMode === 'curated')
    sections: [
      {
        layout: 'hero-spread',
        variant: 'full-bleed',
        media: ['img-02'],
      },
      {
        layout: 'project-introduction',
      },
      {
        layout: 'diptych',
        variant: 'asymmetric-left',
        media: ['img-01', 'img-03'],
      },
      {
        layout: 'technical-documentation',
        eyebrow: { pt: 'Desenhos construtivos', en: 'Construction drawings', fr: 'Dessins techniques' },
        media: ['img-04', 'pdf-01'],
      },
    ],
  },
}
```

---

## 4. Receitas Comuns de Curadoria

### A. Dar destaque a um projeto e colocá-lo em primeiro no seu ano
```js
matriz: {
  featured: true,
  order: 1,
},
```

### B. Mudar o caráter editorial de um projeto sem montar blocos manuais
Escolha um `layoutPreset`:
- `'standard'`: equilíbrio entre narrativa, imagens e documentação técnica.
- `'photographic'`: prioriza pranchas imersivas (`full-bleed`), dípticos e ritmo fotográfico.
- `'technical'`: prioriza legibilidade de plantas, cortes e axonometrias sem recorte.
- `'research'`: destaca diagramas, simulações e processos analíticos (`FIG.`).
- `'minimal'`: apresentação enxuta para estudos pontuais ou projetos com poucas imagens.

```js
'biblioteca-aml': {
  layoutPreset: 'research',
},
```

### C. Trocar a imagem principal (Hero) ou esconder imagens redundantes
```js
'casa-do-lago': {
  heroImage: 'img-03',          // promove um item da galeria como abertura
  excludedImages: ['pdf-01'],   // remove rascunho ou item indesejado da revista
},
```

### D. Ocultar um projeto apenas do Portfólio (mantendo-o na aba Projetos)
```js
terracota: {
  enabled: false,
},
```

### E. Criar uma diagramação 100% autoral (`presentationMode: 'curated'`)
Use `presentationMode: 'curated'` e liste os blocos desejados em `sections`. Os identificadores de layout disponíveis são:
- `'hero-spread'` (`variant`: `'full-bleed'`, `'framed-plate'`, `'technical-plate'`, `'editorial-split'`)
- `'project-introduction'`
- `'diptych'` (`variant`: `'balanced'`, `'asymmetric-left'`, `'asymmetric-right'`, `'vertical-stack'`)
- `'technical-documentation'` (`variant`: `'single-plate'`, `'paired-drawings'`, `'drawing-suite'`, `'document-sheets'`)
- `'full-bleed'`
- `'editorial-grid'` (`variant`: `'lead-plus-pair'`, `'triptych'`, `'quad-folio'`)
- `'text-image'` (`variant`: `'image-right'`, `'image-left'`)
- `'process-research'` (`variant`: `'single-study'`, `'comparative-pair'`, `'analytical-strip'`)
- `'project-closing'` (adicionado automaticamente ao final caso seja omitido)

---

## 5. Boas Práticas de Curadoria

1. **Nunca copie textos ou URLs inteiras de `lib/projects.js`:** referencie imagens pelo `id` da galeria (ex.: `'img-02'`, `'pdf-01'`) sempre que possível.
2. **Preserve a precisão dos desenhos técnicos:** garanta que plantas, cortes, elevações e axonometrias tenham `mediaKind` adequado em `lib/projects.js` (`'plan'`, `'section'`, `'elevation'`, `'axonometric'`, `'drawing'`, `'diagram'`). A engine nunca recorta nem inverte cores desses desenhos.
3. **Informe dimensões (`width` e `height`) nas imagens novas em `lib/projects.js`:** quanto mais completas as dimensões, melhor a engine calcula proporções de dípticos, pranchas panorâmicas e grids sem deslocamento de layout (CLS = 0).
4. **Compartilhe posições exatas da revista com deep links:**
   - Capítulo anual: `/portfolio#2026`
   - Projeto específico: `/portfolio#2026-matriz`
   - Acervo contínuo: `/portfolio#archive`
   - Colofão: `/portfolio#colophon`
   - Em outros idiomas: `/en/portfolio#2026-matriz`, `/fr/portfolio#2026-matriz`
5. **Valide após alterar a curadoria:** execute `npm test` e `npm run build` dentro de `main-site/`.
