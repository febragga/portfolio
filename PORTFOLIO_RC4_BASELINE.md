# Portfólio V1.0-RC4 · Baseline

16 de dezembro de 2026 · Windows · `C:\Site`

A árvore local estava limpa na `main` em `d901f79647cedc54b3f8f90897e0fba549ad19df`. A referência local `origin/main` apontava para o mesmo commit. Não houve consulta ao servidor remoto. A única worktree registrada era a principal. Criei `feat/portfolio-rc4-magazine-experience` a partir desse estado. O pacote `main-site` declara 0.1.0, Next.js 16.3.2 e React 19.2.4. RC4 é a versão do leitor.

| Histórico integrado | Evidência local |
| --- | --- |
| Publication Engine RC2 | `2c5db93` e [relatório técnico](PORTFOLIO_RC2_TECHNICAL_REPORT.md) |
| Direção editorial RC3 | `3c41c0b`, `446a7fe`, `eb567f8` e merge `d9dacab`. [Resultados da RC3](PORTFOLIO_RC3_VALIDATION_REPORT.md) |
| Polimento posterior | `f47c179` e merge `d901f79` com AEX, controles e transição da revista. Os 14 projetos já estavam presentes. |

## Diagnóstico reproduzido

O anexo continha o briefing em texto. As capturas mencionadas não vieram como arquivos separados. Havia evidências anteriores em `docs/portfolio-rc3/evidence`. Registrei a [capa](docs/portfolio-rc4/before-cover.jpg) e o [sumário](docs/portfolio-rc4/before-index.jpg) no build de produção local disponível antes da edição. A versão Git é a da árvore. O build anterior em cache não fornece identificação independente do commit.

Em 1440 × 900 o documento ocupava 1.326 px. A área útil do leitor tinha 642 px de altura. A capa ocupava 687 px e o índice 1.123 px. A combinação de altura mínima, limites próprios do fólio, padding e rodapé do site mantinha duas rolagens. O seletor `.pf-mag-folio__stage` aceitava `overflow-y: auto`. Uma linha absoluta cruzava o grid contínuo do sumário.

`buildPortfolioDocument` reunia capítulos, projetos, blocos, mídia, links e diagnósticos. O Spread Builder atribuía dois fólios por item, porém o leitor e o mapa de miniaturas usavam um único índice de 74 posições para ambas as vistas. A página individual apenas mudava o grid. A toolbar e a barra de navegação repetiam o contador e o progresso. A imersão ocultava o cabeçalho e o rodapé gerais, mantendo os controles internos.

A transição combinava `AnimatePresence` em espera, opacidade, escala e rotação do conjunto com uma folha decorativa independente. O índice mudava no início e um timeout removia a folha. A troca externa, a pré-carga de uma imagem e a animação não tinham um ciclo de vida comum.

## Limites

O [relatório técnico](PORTFOLIO_RC4_TECHNICAL_REPORT.md) delimita os arquivos. Permanecem intactos a base de projetos, regras de composição e overrides, componentes da leitura contínua, Export Studio, paginação de impressão, gerador de PDF e demais seções. O hook de navegação e a toolbar são compartilhados. As provas de regressão incluem a passagem pela leitura contínua. As novas saídas de publicação usam um diretório separado.
