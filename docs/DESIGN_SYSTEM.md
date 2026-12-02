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

Veja o [contrato de preferências de tema](SHARED_THEME_CONTRACT.md) e o [relato da sprint](PORTFOLIO_REDESIGN_V2.md).
