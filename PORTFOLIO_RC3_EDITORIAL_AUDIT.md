# Portfólio RC3 · Auditoria editorial da RC2

14 de dezembro de 2026 · Base de trabalho `2c5db93` em `feat/portfolio-publishing-system`. A árvore estava limpa. O commit `dd267d6` citado na revalidação inicial registra a fase anterior à incorporação de fontes.

## Provas de referência

Conferi o [manifesto da RC2](docs/portfolio-reference-pdfs/rc2-pdf-manifest.json) com as dimensões, páginas, arquivos e fontes. As sete referências têm Geist Light, Regular e Medium e Geist Mono Regular e Medium. Os cinco arquivos `Fernando_Braga_*.pdf` usam Helvetica, Helvetica Bold e Courier. A candidatura antiga tem 33.036.754 bytes e orientação retrato. A referência correta tem 4.908.149 bytes em paisagem. O portfólio completo antigo tem 125.929.154 bytes, 66 páginas e é paisagem. O manifesto atual da RC2 especifica 65 páginas em retrato.

Renderizei as 236 páginas com PDF.js a 1.550 px no lado maior. As folhas seguem a ordem de leitura da esquerda para a direita. Conferi em detalhe os casos indicados e comparei a documentação da Biblioteca com as imagens originais.

| Edição e folha completa | Páginas | Páginas de projeto sem imagem | Exclusivas de documentos |
|---|---:|---|---|
| [01 · Candidatura](docs/portfolio-rc3/sheets/rc2-01.jpg) | 28 | 5, 9, 11, 13, 17, 19, 21, 22, 25, 27 | 11, 19, 22, 27 |
| [02 · Seleção](docs/portfolio-rc3/sheets/rc2-02.jpg) | 23 | 5, 18, 21, 22 | 18, 22 |
| [03 · Técnica](docs/portfolio-rc3/sheets/rc2-03.jpg) | 60 | 5, 19, 24, 26, 28, 29, 32, 35, 37, 38, 43, 45, 51, 58 | 26, 29, 35, 38, 43 |
| [04 · Completa](docs/portfolio-rc3/sheets/rc2-04.jpg) | 65 | 5, 16, 21, 23, 25, 26, 29, 32, 34, 35, 40, 42, 48, 53, 56, 61, 63 | 23, 26, 32, 35, 40 |
| [05 · Digital](docs/portfolio-rc3/sheets/rc2-05.jpg) | 20 | 5, 9, 11, 13, 18, 19 | 11, 19 |
| [06 · Quadrada](docs/portfolio-rc3/sheets/rc2-06.jpg) | 24 | 5, 12, 14, 20, 22, 23 | 14, 20, 23 |
| [07 · A3 retrato](docs/portfolio-rc3/sheets/rc2-07.jpg) | 16 | 5, 9, 11, 14, 15 | 11, 15 |

O indicador de subutilização combina a identificação de projeto no fólio, a ausência da operação de imagem no fluxo PDF e revisão visual. Excluí sumário, capa, aberturas de capítulo e colofão. Ele detecta fragmentação, mas subestima o problema das páginas com pranchas muito pequenas. Uma página de ensaio extensa pode justificar a ausência de imagem.

## Leitura das páginas

- Na 01, cada um dos seis projetos separa a ficha do desenho principal. As páginas 11, 19, 22 e 27 consomem quatro folhas para análise térmica, croquis, leitura territorial e prancha A2. A p. 10 já aproxima as duas vistas da Biblioteca, mas os fundos cinza ocupam mais altura do que o necessário.
- Na 02, a p. 5 concentra texto e ficha na faixa superior. As pp. 20–22 de Solaris repetem identificação, separam a foto da explicação e terminam em dois links. A p. 18 de Casa do Lago dedica uma página a três referências. [Comparação de Solaris](docs/portfolio-rc3/comparisons/09-references.jpg)
- Na 03, o A3 aumenta a distância entre textos pequenos e as bordas. A p. 25 reduz três vistas a uma faixa central. Na 04, a p. 61 traz somente a identificação de Objetos 3D. O vídeo está no acervo e precisa de um link na edição impressa.
- Na 05, o contraste torna o passe-partout ainda mais visível. Na 06, os três renders da p. 13 formam uma faixa estreita. Na 07, o ano isolado da p. 12 antecede um único projeto. O preto na metade inferior do corte de Paisagismo já existe na arte de origem.

## Causas verificadas

`planMediaSequence` anexa PDFs ao último bloco técnico quando disponível. A RC2 desenha a referência apenas quando o bloco não tem imagens. Assim, alguns links desaparecem e outros ganham uma página exclusiva. O paginador já anexa o encerramento ao último bloco. O problema remanescente está na emissão de uma página por abertura, introdução e bloco de mídia. Parágrafos sem imagem associada também podem ficar fora da sequência, como na Escola Pública.

A prévia RC2 usa CSS próprio e o PDF recalcula textos, encaixe e preenchimento em pontos. O contrato físico fornece parte das posições, mas não contém todas as linhas efetivas. A RC3 precisa resolver a composição completa antes da renderização.

## Leitura cruzada

A auditoria confrontou baseline, relatórios técnico e de validação RC2, fidelidade, otimização, handoff, guia do motor, sistema visual da revista e guia editorial. O relatório de otimização e o manifesto descrevem o pipeline em uso. Os trechos sobre Helvetica e imagens originais do guia inicial são históricos. Conferi o arquivo de projetos, traduções, adaptador, resolução de assets, curadoria, seleção de layouts, capítulos, spreads, controles, rota de impressão, CSS, scripts e testes. A composição de publicação pode operar sobre o documento filtrado sem alterar a sequência pública da revista.
