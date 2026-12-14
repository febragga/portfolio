# PORTFOLIO — Editorial Curation Guide (V2.0)

Este manual explica como curar e controlar a apresentação de qualquer projeto na revista digital `/portfolio` e na exportação editorial **sem modificar a engine nem duplicar conteúdo** de `main-site/lib/projects.js`.

---

## 1. Automático por Padrão (Zero Manutenção Obrigatória)

Ao adicionar um novo projeto público em `main-site/lib/projects.js`:
1. O **Unified Asset Resolver** normaliza caminhos (inclusive acentos e espaços), verifica dimensões e aplica fallback inteligente caso alguma imagem esteja indisponível.
2. O ano é identificado automaticamente, criando ou atualizando o capítulo correspondente (ou o capítulo **Acervo** / `#archive` caso não haja ano).
3. Projetos com `published: false`, `draft: true`, `private: true` ou `status: 'rascunho'` são excluídos automaticamente da revista pública e de todas as exportações.
4. A **Editorial Composition Engine 2.0** seleciona automaticamente as famílias de spread (`S01–S14`), respeitando ritmo visual e legibilidade de desenhos técnicos.

Você só precisa editar o arquivo de curadoria quando desejar **controle autoral específico**.

---

## 2. Arquivo de Curadoria

Edite: `main-site/lib/portfolio/config/editorial-overrides.js`

Cada chave em `PORTFOLIO_EDITORIAL_OVERRIDES` corresponde ao `slug` exato do projeto em `lib/projects.js`.

---

## 3. Referência Completa de Opções (`PortfolioEditorialConfig`)

```js
export const PORTFOLIO_EDITORIAL_OVERRIDES = {
  'meu-projeto-slug': {
    // 1. Inclusão / exclusão
    enabled: true, // `false` oculta o projeto do Portfólio mantendo-o na aba Projetos

    // 2. Destaque e ordem editorial dentro do capítulo anual
    featured: true, // destaca no sumário e favorece seleção para capa e Selected Works
    order: 1,       // menor número aparece primeiro dentro do mesmo ano

    // 3. Extensão da apresentação (V0.5)
    presentationLength: 'standard', // 'compact' | 'standard' | 'extended'

    // 4. Modo e preset de composição
    presentationMode: 'automatic', // 'automatic' (padrão) | 'curated'
    layoutPreset: 'standard',      // 'automatic' | 'standard' | 'photographic' | 'technical' | 'research' | 'minimal'
    preferredLayouts: ['full-bleed', 'diptych'], // layouts priorizados no modo automático
    cropBehavior: 'preserve',      // 'preserve' (padrão) | 'cover' | 'contain'

    // 5. Seleção e ordem de assets (use o `id` da galeria ou caminho `src`; nunca duplique arquivos)
    heroAssetId: 'img-02',         // também aceita alias `heroImage`
    assetOrder: ['img-03', 'img-01', 'img-04'], // também aceita alias `imageOrder`
    excludedAssetIds: ['img-05'],  // também aceita alias `excludedImages`

    // 6. Texto introdutório alternativo (localizado PT/EN/FR)
    introduction: {
      pt: 'Introdução específica para a edição editorial.',
      en: 'Editorial introduction tailored for the magazine edition.',
      fr: 'Introduction éditoriale conçue pour la publication.',
    },

    // 7. Sequência manual de spreads (somente quando presentationMode === 'curated')
    manualSpreads: [ // também aceita alias `sections`
      { layout: 'hero-spread', variant: 'full-bleed', media: ['img-02'] },
      { layout: 'project-introduction' },
      { layout: 'diptych', variant: 'asymmetric-left', media: ['img-01', 'img-03'] },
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

## 4. Curadoria por Extensão (`presentationLength`)

| Nível | Comportamento | Indicação |
| :--- | :--- | :--- |
| **`compact`** | Abertura (Hero) + Ficha Técnica/Lead + até 1–2 pranchas principais + Encerramento. | Projetos secundários ou candidaturas compactas. |
| **`standard`** | Equilíbrio editorial completo entre narrativa, imagens principais e documentação. | Padrão da revista digital. |
| **`extended`** | Apresentação aprofundada com todas as pranchas, suítes técnicas, pesquisas e documentos PDF. | Projetos-âncora, portfólio acadêmico ou técnico. |

---

## 5. Diagnóstico Editorial em Desenvolvimento (Editorial Preview)

Durante o desenvolvimento local (`npm run dev`), acesse:

```text
http://localhost:3000/portfolio?debug=editorial
```

A barra de diagnóstico exibe discretamente (exclusivo para ambiente dev, nunca renderizado em produção):
- Família de spread (`S01`–`S14`) e variante ativa.
- Projeto de origem e overrides aplicados.
- Dimensões reais dos assets e alertas de resolução (PPI) para impressão.

---

## 6. Deep Links Estáveis

Os links permanecem válidos mesmo quando novos projetos alteram a paginação da revista:

- Capítulo anual: `/portfolio#2026`
- Projeto por slug simples (recomendado): `/portfolio#ed-solaris`, `/portfolio#matriz`
- Projeto com âncora anual: `/portfolio#2025-ed-solaris`
- Modo específico na abertura: `/portfolio?view=magazine`, `/portfolio?view=single`, `/portfolio?view=reading`
- Idiomas: `/en/portfolio#ed-solaris`, `/fr/portfolio#ed-solaris`

---

## 7. Checklist Rápido Após Alterar Curadoria ou Adicionar Projeto

Execute dentro de `main-site/`:
1. `npm run audit:assets` — confirma zero caminhos quebrados, zero divergências de caixa (Linux) e dimensões verificadas.
2. `npm test` — executa os 26 testes unitários, de assets, de paginação, de PDF e de escala (10–100 projetos).
3. `npm run lint` e `npm run build` — garante zero erros de ESLint e build de produção limpo.

## 8. Composição das exportações RC3

A curadoria continua em `editorial-overrides.js`. A composição impressa reúne blocos do mesmo projeto. Uma seção manual pode compartilhar página com outras. A ordem das imagens, as legendas, a introdução localizada e as exclusões vêm do documento editorial. Para manter um enquadramento integral, use `cropBehavior: 'contain'`. O modo `cover` explícito afeta fotos e renders do miolo. Os desenhos ficam inteiros.

A edição compacta usa o recorte de mídia e narrativa existente. Para publicar a documentação extensa, escolha uma extensão maior. A escolha de capa, de capítulos e de códigos no Studio pertence à exportação local. Consulte o [guia de composição](PORTFOLIO_RC3_COMPOSITION_ENGINE.md) e as [provas comparativas](PORTFOLIO_RC3_BEFORE_AFTER_REPORT.md).
