# Portfólio V1.0-RC4 · Relatório técnico

## Resultado

A [baseline](PORTFOLIO_RC4_BASELINE.md) já continha a integração da RC3 e o polimento posterior. A RC4 limita a mudança funcional aos modos paginados e às conexões necessárias na navegação compartilhada. A arquitetura completa está em [páginas e câmera](PORTFOLIO_MAGAZINE_ARCHITECTURE.md), [virada](PORTFOLIO_PAGE_FLIP_ENGINE.md) e [UX](PORTFOLIO_MAGAZINE_UX_REPORT.md).

São 14 projetos, quatro capítulos, 72 imagens distintas na publicação, 74 duplas e 148 páginas. A edição do leitor continua independente dos formatos físicos e presets de exportação. Não houve inclusão de dependências, mudança de pacote ou de lockfile.

## Inventário em `main-site`

| Caminhos relativos | Responsabilidade |
| --- | --- |
| `lib/portfolio/engine/magazine-layout.js` e `spread-builder.js` | Página, perfil de câmera, sumário, continuação, montagem e resolução de destinos. |
| `app/components/portfolio/magazine/magazine-page.jsx` | Composições canônicas em HTML e mídia nativa. |
| `magazine-mode.jsx`, `use-page-turn.js`, `use-camera.js` e `thumbnails-drawer.jsx` no mesmo diretório | Controles, ciclo de vida das faces, transformações, entrada unificada, preferências e seleção por página ou dupla. |
| `app/components/portfolio/reader/portfolio-experience.jsx` e `hooks/use-portfolio-navigation.js` sob `app/components/portfolio` | Posição, restauração, hash, mudança de modo e integração com modais. |
| `app/components/portfolio/navigation/editorial-toolbar.jsx` | Mantém progresso e localização na leitura e recebe a câmera nos modos paginados. |
| `lib/i18n/dictionaries/pt.js`, `en.js` e `fr.js` | Nomes das ferramentas e transições. |
| `app/[locale]/portfolio/page.js`, `styles/portfolio-magazine.css` e `styles/portfolio-publication.css` | Carregamento na rota, estilos delimitados e remoção do CSS antigo exclusivo da revista. Os estilos da impressão e do Studio foram mantidos. |
| `tests/portfolio-rc4.test.mjs` e `scripts/run-rc4-magazine.mjs` | Testes unitários, matriz de tela, interações, contagem de quadros, screenshots e GIFs. |
| `scripts/generate-reference-pdfs.mjs`, `scripts/inspect-rc2-pdfs.mjs`, `scripts/run-rc2-e2e-qa.mjs` e `.gitignore` | Diretório opcional de provas por variável de ambiente. O teste existente aceita o novo título da capa e inclui Contato. Mantidos os nomes originais dos JSONs gerados. |

Na raiz estão os sete relatórios `PORTFOLIO_*.md` da RC4 e as evidências em [docs/portfolio-rc4](docs/portfolio-rc4). Os JSONs de publicação e regressão registram os caminhos absolutos das provas locais reproduzíveis. Os PDFs pesados ficam separados. Nenhum arquivo da RC3 foi usado como destino na execução final.

## Decisões de implementação

O navegador compõe camadas HTML inertes durante a virada. O motor altera diretamente recortes, opacidade e transforms. O estado React acompanha a montagem e o commit, sem reconciliação por quadro da dobra. São reutilizados o componente de mídia, as métricas tipográficas, as fontes locais da publicação, os tokens do site, Base UI e a resolução de URLs existente. A escolha de implementação e seus limites estão no [relatório da virada](PORTFOLIO_PAGE_FLIP_ENGINE.md).

Temas, imagens, destinos e contagem foram verificados em produção local. A prévia `next dev --webpack` encontrou a restrição de avaliação dinâmica da CSP no ambiente local. A inspeção preliminar de desenvolvimento usou um contexto isolado de teste. As capturas finais, os testes e os GIFs foram gerados em `next start` com a política normal. O CSP do site permaneceu intacto.

## Pendências

A [matriz de validação](PORTFOLIO_RC4_VALIDATION_REPORT.md) detalha os dois itens parciais, os limites do ensaio e as medições. A composição de futuras edições exige conferir títulos excepcionalmente extensos, a métrica das fichas e o recorte das imagens autorizadas. Os dois avisos de resolução da auditoria não foram tratados nesta atualização de leitura.
