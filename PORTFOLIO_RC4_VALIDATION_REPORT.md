# Portfólio RC4 · Validação

16 de dezembro de 2026 · Windows · Node 22.14.0 · Chromium 159.0.8154.59 headless · servidor local de produção

**Resultado no ambiente testado · 16 PASS, 2 PARTIAL, 0 FAIL, 0 NOT TESTED.** A primeira virada e a qualidade em hardware móvel real continuam em aberto. Esta classificação vale para as verificações descritas.

## Critérios de aceite

| ID | Estado | Evidência |
| --- | --- | --- |
| MAG-01 | PASS | [Testes RC4](main-site/tests/portfolio-rc4.test.mjs) conferem IDs, lados, mídia, prosa e âncoras nos três idiomas. [Capa](docs/portfolio-rc4/cover.jpg) e [folha individual](docs/portfolio-rc4/single.jpg). |
| MAG-02 | PASS | [Medições](docs/portfolio-rc4/validation.json) da caixa integral em sete configurações paginadas. |
| MAG-03 | PASS | Excesso vertical e horizontal do documento igual a zero nas sete. [Sumário anterior](docs/portfolio-rc4/before-index.jpg) e [atual](docs/portfolio-rc4/contents.jpg). |
| MAG-04 | PARTIAL | [Frente e verso](docs/portfolio-rc4/flip.gif), [gesto](docs/portfolio-rc4/curl.gif) e [retorno](docs/portfolio-rc4/cancel.gif) funcionais. A dobra é geométrica plana, com volume visual simulado. Há engasgos no primeiro giro. |
| MAG-05 | PASS | [Ensaio interativo](docs/portfolio-rc4/validation.json) com oito cliques e um commit, cancelamento, resize durante a animação, movimento reduzido e recarga. |
| MAG-06 | PASS | [Documentação](docs/portfolio-rc4/technical.jpg), [panorama](docs/portfolio-rc4/panorama.jpg) e testes da proibição de sangria técnica. |
| MAG-07 | PASS | [Sumário](docs/portfolio-rc4/contents.jpg) com links, divisão por capítulo e fólios. Teste com 120 projetos confere destinos adicionais. |
| MAG-08 | PASS | [Abertura](docs/portfolio-rc4/cover.jpg) com contador editável, um progresso, miniaturas e navegação agrupada. |
| MAG-09 | PASS | [Imersão](docs/portfolio-rc4/immersive.jpg), [navegação](docs/portfolio-rc4/immersive-turn.gif), saída por Escape e fullscreen nativo. As caixas medidas antes e depois de revelar controles coincidem. |
| MAG-10 | PASS | As 148 âncoras resolvem para a página correspondente. Segunda folha recuperada após ida e volta e recarga. [Página 086 em três idiomas](docs/portfolio-rc4/continuity.json). |
| MAG-11 | PASS | [Execução RC4](docs/portfolio-rc4/validation.json) com mouse, teclado, borda, swipe e pinça via protocolo de toque Chromium. |
| MAG-12 | PASS | [Zoom e pan](docs/portfolio-rc4/zoom.jpg) por arraste, roda sobre largura ajustada, zoom no cursor e pinça sem virar página. |
| MAG-13 | PARTIAL | [Tempos por virada](docs/portfolio-rc4/validation.json). Intervalo máximo de 209,9 ms no primeiro giro. Do segundo ao sexto o máximo foi 16,8 ms. |
| MAG-14 | PASS | [Claro](docs/portfolio-rc4/light.jpg) e [escuro](docs/portfolio-rc4/dark.jpg). Token de tema trocado durante arraste e retorno pelo menu após a virada. |
| MAG-15 | PASS | [Troca PT → EN → FR → PT](docs/portfolio-rc4/continuity.json) manteve a folha. Varredura das 74 duplas por idioma. |
| MAG-16 | PASS | [Regressão](docs/portfolio-rc4/regression.json) retorna ao Edifício Solaris após Leitura. Rolagem nativa por Page Down e smartphone verificadas. |
| MAG-17 | PASS | [Regressão de download e impressão](docs/portfolio-rc4/regression.json) e [inspeção de nove PDFs](docs/portfolio-rc4/publication.json). |
| MAG-18 | PASS | [Seis rotas](docs/portfolio-rc4/regression.json) com HTTP 200 e sem falhas detectadas em imagens visíveis ou console. Home, Projetos, Solaris, Sobre, Contato e Built-ins. |

## Execução

| Verificação em `main-site` | Resultado |
| --- | --- |
| `npm run audit:assets` | 14 projetos, 96 referências válidas, 78 referências a imagens, zero caminhos quebrados e duas abaixo do alvo de resolução padrão. |
| `npm test` | 58/58, incluindo os 52 anteriores e seis novos. Acervo sintético com 120 projetos e mais de 200 duplas verificado no resolver. |
| `npm run lint` e ESLint de `lib scripts tests` | Código 0 sem avisos. |
| `npm run build` | 75/75 páginas estáticas. |
| `npm run generate:pdfs` | Sete edições em pasta isolada. |
| `npm run qa:e2e` | 90/90 URLs locais, 6/6 viewports, 6/6 rotas. Preferências corrompidas recuperadas. Simulação 404 de Solaris com uma solicitação e fallback tipográfico. |
| `npm run qa:pdfs` | Nove arquivos sem páginas vazias. Download EN com 16 páginas, marcadores e 5,81 MiB. Selected Works PT com 15 páginas em HTML, impressão do Chromium e PDF binário. 27 imagens decodificadas na impressão e zero sobreposições reportadas. |
| `node scripts/run-rc4-magazine.mjs` | [Registro e métricas](docs/portfolio-rc4/validation.json), sem erros de página. Cinco GIFs e dez capturas. |

## Enquadramento

| Viewport | Vista inicial | Área da publicação em px, arredondada | Excesso vertical do site |
| --- | --- | --- | --- |
| 2560 × 1440 | Revista | 1721 × 1217 | 0 |
| 1920 × 1080 | Revista | 1218 × 861 | 0 |
| 1440 × 900 | Revista | 980 × 693 | 0 |
| 1366 × 768 | Revista | 793 × 561 | 0 |
| 1024 × 768 | Revista | 793 × 561 | 0 |
| 1180 × 820 com toque | Revista | 867 × 613 | 0 |
| 768 × 1024 com toque | [Página](docs/portfolio-rc4/tablet.jpg) | 551 × 779 | 0 |
| 390 × 844 com toque | Leitura | Fluxo vertical | 30.575 px navegáveis |

No desktop, as 222 duplas percorridas por teclado nos três idiomas passaram na comparação de largura e altura de conteúdo, cabeçalho, rodapé, listas, fichas e pranchas com tolerância de 2 px. A medição exclui os panoramas que usam duas janelas por definição. A inspeção visual foi amostral. Em 1440 × 900, o [estado anterior](PORTFOLIO_RC4_BASELINE.md) tinha 426 px de excesso externo e 481 px internos no índice.

## Desempenho e alcance

A medição usou `performance.now()` em callbacks de `requestAnimationFrame` durante seis viradas físicas entre capa e sumário em 1440 × 900, sem captura simultânea no ensaio de cadência. Dos 321 intervalos, a mediana foi 8,3 ms e o percentil 95 foi 11,4 ms. Os quatro intervalos acima de 33,4 ms ocorreram na primeira virada. O maior foi 209,9 ms. A limitação de avanço evita saltos grandes na geometria, mas não elimina a pausa. A cadência de callbacks não garante a apresentação de cada quadro pelo monitor.

Os [GIFs](PORTFOLIO_PAGE_FLIP_ENGINE.md) usam a interface real com avanços controlados do relógio do Playwright. O tempo foi ampliado para inspeção, sem interpolação de imagens. As medições usaram relógio normal. A execução não inclui Safari, Firefox, iOS ou Android físicos, leitor de tela, impressão em papel ou medição de consumo de GPU. O acervo completo em navegador contém 14 projetos. O teste de escala adicional é de dados e paginação.
