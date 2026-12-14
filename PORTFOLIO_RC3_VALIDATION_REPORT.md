# Portfólio RC3 · Validação técnica e editorial

14 de dezembro de 2026 · Windows · Node 22.14.0 · Next.js 16.3.2 · Chromium local

## Execuções

| Comando em `main-site` | Resultado observado |
|---|---|
| `npm run audit:assets` | 13 projetos, 81 referências válidas, 64 referências a imagens, zero caminhos quebrados, divergências de caixa ou dimensões ausentes. Duas abaixo do alvo padrão de auditoria. |
| `npm test` | 52 aprovados, zero falhas, zero ignorados. Os 39 anteriores foram executados sem alteração de expectativas. |
| `npm run lint` | Código de saída 0. |
| `node_modules/.bin/eslint.cmd lib scripts tests --max-warnings=0` | Código de saída 0. |
| `npm run build` | Compilação de produção e 72 páginas estáticas concluídas. |
| `npm run generate:pdfs` | Sete edições, três provas de capa e manifesto RC3. |
| `npm run qa:e2e` | 75/75 recursos, 6/6 viewports e 5/5 rotas. Download, impressão, recuperação de preferências corrompidas e fallback da imagem de Solaris exercitados. |
| `npm run qa:pdfs` | Nove arquivos inspecionados, sete folhas binárias completas e provas de impressão. Cinco variantes Geist identificadas nas referências. |

O servidor de produção usou `npm start -- -p 3102 -H localhost`. A primeira execução com host `127.0.0.1` entrou em ciclo de redirecionamento na rota PT. Vincular o processo ao mesmo nome de host da reescrita interna resolveu o ambiente local. A verificação de fontes passou a ler os objetos BaseFont, pois a busca em bytes brutos retornava zero em arquivos com objetos comprimidos.

## Conteúdo e paginação

Os 13 testes novos exercitam abertura com ficha curta, autoria e colaboração, desenho único, galeria mista com 18 imagens, proporções extremas, texto longo, ligações documentais, seleção vazia, três estilos de capa, fallback, todos os presets, mapeamento de capítulos, seis formatos em três idiomas, temas, paridade de configuração entre prévia e impressão, limites e interseções de caixas. Conferem também a associação de texto ao mapa, a extração de texto do PDF, bookmarks e destinos de navegação. O ensaio de texto completo compara o conteúdo canônico normalizado com as linhas do corpo para os projetos atuais.

| Referência | Páginas | Marcadores | Links internos | Links externos | Avisos de resolução |
|---|---:|---:|---:|---:|---:|
| 01 | 16 | 11 | 14 | 13 | 0 |
| 02 | 15 | 9 | 10 | 14 | 5 |
| 03 | 37 | 18 | 26 | 29 | 35 |
| 04 | 39 | 20 | 30 | 32 | 4 |
| 05 | 10 | 9 | 10 | 9 | 3 |
| 06 | 13 | 9 | 10 | 13 | 3 |
| 07 | 8 | 8 | 8 | 8 | 6 |

Os destinos HTTP extraídos dos PDFs foram conferidos no servidor local. Os 51 caminhos distintos retornaram 200. A primeira conferência revelou uma resposta 404 para a planta de cobertura de Solaris, cujo nome contém parênteses. A escrita hexadecimal dos bytes da URI preservou os caracteres literais. A verificação cobre rotas e arquivos locais. O envio de e-mail e a disponibilidade do domínio público dependem de serviços externos. [Verificação de links](docs/portfolio-rc3/evidence/rc3-link-check.json)

## Paridade e inspeção

A candidatura tem 16 páginas, 4,49 MiB na CLI e 6,06 MiB no download Chromium. O otimizador da CLI usa Sharp. O navegador usa canvas. A estimativa da interface foi de 5,4 MiB. Um ensaio adicional do portfólio completo PT, A4 paisagem com qualidade digital, produziu 43 páginas e 8.111.743 bytes, cerca de 7,74 MiB, com 58 imagens.

Em Selected Works PT, a rota HTML, a impressão Chromium e o PDF binário têm 15 páginas. Foram decodificadas 27 imagens, incluídos QR e miniaturas, com zero falhas e zero conflitos com o fólio. A impressão Chromium mediu 297 × 209,9 mm e 23,82 MiB. O binário mediu 297 × 210 mm e 5,26 MiB. O arredondamento e a rasterização tipográfica variam. As quebras e o posicionamento coincidem nas provas inspecionadas.

- [Capa](docs/portfolio-rc3/evidence/fidelity-3way-page-01-cover.png) · [Índice](docs/portfolio-rc3/evidence/fidelity-3way-page-02-toc.png) · [Matriz](docs/portfolio-rc3/evidence/fidelity-3way-page-03-matriz.png) · [Colofão](docs/portfolio-rc3/evidence/fidelity-3way-colophon.png)
- [Studio](docs/portfolio-rc3/evidence/export-studio-en.png) · [Relatório E2E](docs/portfolio-rc3/evidence/rc3-e2e-results.json) · [Inspeção dos PDFs](docs/portfolio-rc3/evidence/rc3-pdf-inspection-report.json) · [Manifesto](docs/portfolio-rc3/rc3-pdf-manifest.json)

Foram renderizadas todas as páginas da RC2 e da RC3, com revisão das folhas e ampliação de páginas representativas. A nova renderização após corrigir as URIs reproduziu as mesmas 138 páginas e três capas, verificadas byte a byte nos JPEGs. A avaliação utiliza a [matriz editorial](PORTFOLIO_RC3_BEFORE_AFTER_REPORT.md). As verificações de navegador cobrem Chromium. A homologação estética e a prova física ficam pendentes de revisão humana.
