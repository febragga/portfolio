# Sistema visual do portfólio

O portfólio e o GeoGenViewer compartilham a identidade do redesign editorial v0.9.14. A referência é o commit `22616c8` da [main do GeoGenViewer](https://github.com/febragga/geogenviewer/tree/22616c8a3b30e7aa8fc5f8212634af09a1e2a198). O portfólio usa uma escala editorial maior para títulos, respiros e imagens de projeto.

## Cores e funções

Os primitivos de `main-site/styles/tokens.css` alimentam tokens semânticos e superfícies de componentes. Essa estrutura segue o modelo usado no GeoGenViewer e no [tweakcn](https://tweakcn.com/).

| Papel | Portfólio | GeoGenViewer | Architectural Paper | Graphite |
| --- | --- | --- | --- | --- |
| Fundo | `--color-bg` | `--gg-bg-app` | `#F6F5F1` | `#0C0D0E` |
| Painel | `--color-surface` | `--gg-bg-panel` | `#FDFDFB` | `#17191A` |
| Prancha de interface | `--color-bg-soft` | `--gg-bg-subtle` | `#E9E8E4` | `#202223` |
| Seleção | `--color-active` | `--gg-bg-active` | `#E9E7E0` | `#2A2D2F` |
| Linha estrutural | `--color-border` | `--gg-border-subtle` | `#D9D8D3` | `#343637` |
| Texto principal | `--color-ink` | `--gg-text-primary` | `#242627` | `#F1F1EE` |
| Texto secundário | `--color-ink-dim` | `--gg-text-secondary` | `#454A4C` | `#B4B8B7` |
| Texto auxiliar | `--color-ink-faint` | `--gg-text-muted` | `#616668` | `#949897` |
| Acento e foco | `--color-accent` | `--gg-accent` | `#24668B` | `#B5DAF2` |
| Acento em hover | `--color-accent-interactive` | `--gg-accent-hover` | `#154A66` | `#89C8FA` |
| Texto sobre o acento | `--color-accent-ink` | `--gg-accent-ink` | `#FFFFFF` | `#0C0D0E` |
| Azul da marca GeoGenViewer | `--brand-blue` | `--gg-brand` | `#3B82F6` | `#3B82F6` |

A assinatura usa a forma do SVG original e uma cor de tinta ajustada ao tema ativo. Renders, fotos e capturas mantêm as cores do arquivo. Pranchas técnicas têm suporte neutro `#EDF0F3` e enquadramento que preserva sua proporção.

## Tipografia, composição e controles

- Geist para títulos, textos e navegação. Geist Mono para ficha, legenda, numeração de acervo e atalhos. As fontes são servidas pelo Next.js.
- Grade estrutural de 12 colunas em desktop e quatro em tablets estreitos e smartphones. Margens, intervalos e ritmo vertical usam `--gutter`, `--grid-gap` e `--section-space`.
- Controles com raio de 4 px e menus com 6 px, em linha com os raios `--gg-radius-sm` e `--gg-radius-md`. Menu de tema com sol, lua e monitor, traço de 1,75 px e marca de seleção.
- A página atual usa um sublinhado e `aria-current`. O foco de teclado usa contorno de 2 px. Contraste de texto depende dos tokens de texto e acento, e bordas sutis marcam a estrutura.
- Interações comuns usam 150 ms. Transições maiores usam 220 ms, com a curva `cubic-bezier(0.2, 0, 0, 1)`. O índice rápido abre imediatamente. Os movimentos aplicados a fotos ficam restritos a dispositivos com ponteiro preciso e preferência de movimento compatível.
- O seletor de tema usa Base UI. O índice usa Base UI e cmdk. As galerias aproveitam Framer Motion onde a troca de mídia pede continuidade.

## Escala tipográfica editorial (v2.1)

Definida em `main-site/styles/tokens.css` com fórmulas fluidas `clamp()` que combinam unidades `rem + vw` e mantêm razão máxima ≤ 2,5× entre limites (WCAG 1.4.4 Resize Text):

| Função | Token | Intervalo aproximado | Uso |
| --- | --- | --- | --- |
| Display | `--type-display` | `44–100 px` | Aberturas institucionais (`/contato`, `/sobre`) |
| Título de projeto | `--type-project-title` | `38–80 px` | `<h1>` nas páginas de projeto |
| Título de seção | `--type-section-title` | `30–52 px` | `Arquivo visual`, `Contato direto`, chamadas de seção |
| Lead editorial | `--type-editorial-lead` | `22–31 px` | Introduções curtas (`≤ 165` caracteres) |
| Texto introdutório | `--type-intro` | `18–22 px` | Parágrafos iniciais extensos em `paired-prose` |
| Parágrafo | `--type-body` | `16–18,5 px` | Corpo textual (`45–66ch`, `line-height: 1.7–1.72`) |
| Legenda | `--type-caption` | `13–15 px` | Legendas e notas editoriais |
| Metadados / Técnico | `--type-meta` | `11,5–13 px` | Índices, fichas técnicas e rótulos em Geist Mono |

### Composição adaptativa da seção de contexto

O template de projetos (`getProjectContextLayout` em `main-site/lib/projects.js`) adapta automaticamente a diagramação de `02 · Contexto` à extensão real do conteúdo sem alterar textos autorais:

- **`editorial-split`:** lead conciso e corpo médio em duas colunas equilibradas.
- **`paired-prose`:** quando a descrição inicial é um parágrafo extenso (como em `Objetos 3D`), as duas colunas recebem escalas de leitura compatíveis (`--type-intro` + `--type-body`), evitando linhas curtas e desequilíbrio vertical.
- **`editorial-stack`:** quando a narrativa principal é extensa (`> 440` caracteres), lead e corpo empilham na mesma coluna de leitura (`max-width: 66ch`), eliminando vazios laterais sem intenção compositiva.

## Política de integridade de mídias

O container adapta-se à mídia; `object-fit: cover` não é aplicado indiscriminadamente a desenhos técnicos, maquetes isoladas ou vídeos.

| Contexto | Política aplicada |
| --- | --- |
| Imagem de abertura (`case-hero`) | Proporção intrínseca (`--hero-aspect` / `--hero-ratio`) com `object-fit: contain` e suporte controlado (`auto`, `model`, `mat`, `paper`, `studio`, `dark`). |
| Desenhos técnicos, plantas, cortes e axonometrias | `object-fit: contain` integral em galeria, abertura e lightbox, com zoom/pan acessíveis e suporte neutro (`--media-mat` ou `#FFFFFF` para pranchas CAD). |
| Vídeos (`EditorialVideoPlayer`) | `object-fit: contain` preservando a orientação original (ex.: vertical `1600×3200`), poster compatível, `preload="metadata"`, controle central antes do play e barra inferior discreta com scrubber, tempo, mudo e tela cheia. |
| Capturas de ferramentas (`GeoGenViewer`) | Proporção intrínseca `16 / 10` em todos os containers de destaque e galeria. |
| Miniaturas de arquivo e paginação | `cover` controlado para renders fotográficos; `contain` para maquetes isoladas (`Log Paper House`) e desenhos técnicos (`Escola`, `Lelé`, `Biblioteca AML`, `Desenhos`, `Paisagem`). |

## Linhas editoriais interativas (`Contato direto`)

Todas as linhas compartilham o mesmo grid de quatro trilhas (`índice | categoria | valor | ações`) com largura fixa na coluna de ações e `padding-inline` simétrico, garantindo alinhamento vertical rigoroso dos valores e espaçamento consistente das ações mesmo quando a linha não possui botão de copiar. O feedback de cópia ocorre inline no próprio controle com ícone de confirmação e estado `aria-live="polite"`.

Veja o [contrato de preferências de tema](SHARED_THEME_CONTRACT.md), o [relato do redesign v2](PORTFOLIO_REDESIGN_V2.md) e o [relato da sprint v2.1](PORTFOLIO_V2.1_REFINEMENT.md).
