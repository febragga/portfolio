# UI_AUDIT.md — Fernando Braga Portfolio (V3.0 Audit)

**Site de Produção Auditado:** https://www.fernandobragaportfolio.com.br/  
**Repositório:** `c:\Site\main-site`  
**Resoluções Avaliadas:** Desktop (`1440×900`), Tablet (`768×1024`), Mobile (`390×844`)  
**Nota de Referência:** A captura de tela do Cura Ateliê mencionada no briefing não acompanhou o prompt; a análise e o redesign aplicam os princípios explícitos da especificação (*Architectural Editorial Design meets Premium Application UI* — superfícies tonais grafite em camadas, bordas finas 1px, hierarquia luminosa e controles com indicadores animados).

---

## 1. Auditoria Técnica do Repositório (`main-site/`)

| Aspecto | Estado Atual Observado |
|---|---|
| **Framework & Runtime** | Next.js `16.3.2` (App Router, `--webpack`), React `19.2.4`, JavaScript (`.js` / `.jsx` com `jsconfig.json`) |
| **Estilização** | `@tailwindcss/postcss` `^4.1.18` + CSS editorial dedicado por rota em `main-site/styles/` (`globals.css`, `home.css`, `projetos.css`, `projeto-detalhes.css`, `gallery.css`, `sobre.css`, `contato.css`) |
| **Fontes Tipográficas** | Sem `next/font`: `--font-display` e `--font-body` usam `Arial, "Liberation Sans", sans-serif`; `--font-technical` usa `ui-monospace` do sistema |
| **Animações & 3D** | `framer-motion` `^12.29.2`, `three` `^0.182.0`, `@react-three/fiber` `^9.5.0`, `@react-three/drei` `^10.7.7` |
| **Bibliotecas UI (V2.0)** | `@base-ui/react`, `cmdk`, `sonner`, `vaul`, `@number-flow/react` |
| **Rotas** | `/`, `/projetos`, `/projetos/[slug]` (12 projetos em SSG), `/sobre`, `/contato`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, OG/Twitter dynamic images |
| **CSP & Segurança** | `next.config.js` define headers com `font-src 'self' data:` e `script-src 'self' 'unsafe-inline'` |

---

## 2. Achados da Auditoria Visual & Funcional (Classificados por Severidade)

### Crítico
1. **Tipografia sistêmica genérica (`Arial` / `ui-monospace`):** `globals.css` depende de `Arial` para display e corpo, reduzindo o refinamento editorial esperado de um portfólio contemporâneo de arquitetura e gerando variação entre Windows, macOS e Linux.
   - *Proposta:* Carregar fontes profissionais via `next/font/google` (`Inter` ou `Plus_Jakarta_Sans` / `Geist` + `IBM_Plex_Mono` / `Geist_Mono`) servidas localmente pelo Next.js (`'self'`, 100% compatível com a CSP atual).
2. **Overscaling horizontal em mobile (390px) nos títulos `clamp(...)`:** Conforme evidenciado na captura de produção de `/contato` (`final_step_41.png`), `"Vamos conversar."` tangencia/corta na margem direita em 390px; títulos display em `sobre.css` e `projeto-detalhes.css` sofrem risco similar em strings longas.
   - *Proposta:* Ajustar escalas fluídas com teto seguro para `390px` e `overflow-wrap: break-word` / `hyphens` controlado onde necessário.
3. **Filtro "Ano" em `/projetos` exibindo hífens (`-` e `–`):** `main-site/lib/projects.js` (`getYears`) não filtra valores placeholder (`'-'` em `desenhos`, `'–'` em `objetos-3d`), gerando opções de filtro inválidas na interface.
   - *Proposta:* Filtrar apenas anos numéricos válidos em `getYears()` e padronizar `formatLabel` para valores ausentes.

### Importante
4. **Paleta e elevação tonal vs. direção Architectural Editorial UI:** O tema atual (`#080d16` / `#0d1421` / `#121b2a` com `#2d6cff` saturado) tem contraste azulado forte, enquanto o redesign V3.0 pede superfícies grafite em camadas (`#0C0D0E` → `#17191A` → `#202223`), bordas `#343637`, textos `#F1F1EE` / `#A2A5A4` / `#747776` e acento suave `#A5B4AA` reservado a estados ativos, links e indicadores.
   - *Proposta:* Migrar os tokens de `globals.css` para o sistema tonal **Architectural Editorial UI** (`#0C0D0E` / `#17191A` / `#202223` / `#343637` / `#F1F1EE` / `#A2A5A4` / `#747776` / `#A5B4AA`), preservando a leitura nítida dos desenhos técnicos em pranchas claras (`#edf0f3`).
5. **Navegação sem indicador animado de seção ativa:** O header atual usa apenas sublinhado CSS simples (`scaleX`) e no mobile o botão `⌘K` precisa compor harmonicamente com uma **Floating Navigation** compacta ou barra grafite refinada com indicador fluido (`layoutId` do `framer-motion`) para a rota ativa.
   - *Proposta:* Criar `PortfolioNavigation` + `NavigationIndicator` com superfície grafite elevada, borda `#343637` e indicador animado com `framer-motion` (`layoutId`) respeitando `prefers-reduced-motion`.
6. **Bug de texto em `/projetos` e `/projetos/casa-do-lago`:**
   - Em `projetos/page.js`, verificar espaçamento do plural (`"07 resultado s"` reportado na auditoria em produção; já corrigido em V2.0, garantir que permaneça limpo).
   - Em `lib/projects.js` (Casa do Lago), há grafia `"idelizado"`/`"idelização"` (corrigir se autorizado sem alterar sentido) e em `projeto-da-paisagem` há `"platas"`/`"tensoesctructuras"`.
7. **Scroll-margin sob sticky header em `/projetos/[slug]`:** Ao navegar por âncora (`#galeria-01`) para a galeria, o topo do visualizador tangencia o header fixo.
   - *Proposta:* Adicionar `scroll-margin-top: calc(var(--header-height) + 1.5rem)` em `.atlas-gallery__stage` e seções ancoráveis.

### Refinamento
8. **Componentização Editorial Reutilizável:** Extrair componentes semânticos (`ProjectPreview`, `ProjectMetadata`, `ProjectHero`, `EditorialSection`, `ProjectNavigation`, `FloatingAction`) para consolidar a linguagem editorial entre Home, Arquivo e Case Studies sem duplicar markup.
9. **Transições e Microinterações com Motion for React:**
   - Adicionar revelação progressiva discreta (`opacity` + `translateY(12px)` / `clip-path` sutil em imagens) respeitando a duração alvo (`120–200ms` hover, `150–250ms` botões, `200–350ms` menus, `350–550ms` revelação de imagens) e `prefers-reduced-motion`.
   - Em `ProjectPreview`, aplicar combinação contida (zoom sutil `1.02` na imagem + borda `#A5B4AA` + indicador direcional `↗` apenas em `@media (hover: hover) and (pointer: fine)`).
10. **Carregamento de Pranchas e Lightbox:** Adicionar estado de carregamento sutil (shimmer tonal `#17191A` → `#202223` sem saltos de layout) e barra de progresso/índice clara no visualizador da galeria.
