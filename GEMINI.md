# Architectural Portfolio — Design Engineering & UI Rules

Este repositório contém o portfólio de arquitetura, urbanismo e visualização de **Fernando Braga** (`main-site/`, Next.js App Router + React 19 + CSS editorial).

## Diretrizes Persistentes de UI e Arquitetura de Frontend

1. **Prioridade a componentes acessíveis e maduros:** Antes de construir manualmente modais, drawers, command palettes, tooltips, notificações ou transições numéricas, consulte a skill `pick-ui-library` e reutilize as bibliotecas já adotadas no projeto (`@base-ui/react`, `sonner`, `vaul`, `cmdk`, `@number-flow/react`, `framer-motion`).
2. **Reutilização antes de criação:** Reutilize tokens de design, classes estruturais (`.site-grid`, `.grid-12`, `.technical-label`, `.section-index`, `.text-link`) e componentes existentes em `main-site/app/components/` antes de criar novos componentes.
3. **Animações discretas, justificadas e performáticas:** Toda animação deve animar apenas propriedades compostas (`transform`, `opacity`, `clip-path`), respeitar `prefers-reduced-motion`, usar curvas de saída responsivas (`var(--ease-out)`) e seguir os critérios de `review-animations` e `animation-performance`. Regra: **ONE STANDOUT MOMENT PER PAGE**.
4. **Zero bibliotecas redundantes:** Nunca instale duas bibliotecas para resolver o mesmo problema (ex.: não misturar Radix UI com Base UI para os mesmos primitivos). Verifique `main-site/package.json` antes de adicionar dependências.
5. **Estética arquitetônica acima de tendências genéricas:** Preserve a linguagem editorial suíça/arquitetônica (fundo `#0C0D0E`, superfícies `#17191A` / `#202223`, bordas `#343637`, acento azul-gelo `#B5DAF2` / interativo `#89C8FA` / atenuado `#506575` / suave `#D9EDFA`, tipografia `Geist` + `Geist Mono`, linhas estruturais `1px`, proporções de prancha). Evite gradientes roxos/azuis genéricos, glassmorphism indiscriminado, sombras pesadas ou cards estilo SaaS.
