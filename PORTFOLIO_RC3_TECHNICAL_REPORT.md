# Portfólio V1.0-RC3 · Relatório técnico consolidado

14 de dezembro de 2026 · Branch `feat/portfolio-rc3-editorial-art-direction` · Base RC2 `2c5db93`

## Entrega prioritária

A [edição em inglês para candidatura](docs/portfolio-rc3/Reference_01_Internship_Application_A4L_EN.pdf) reúne seis projetos e 16 imagens distintas em 16 páginas A4 horizontais. Na RC2 eram 28 páginas. A versão gerada por linha de comando tem 4,49 MiB e a baixada pelo Chromium tem 6,06 MiB. Ambas ficam abaixo da meta de 10 MiB. A referência tem 11 marcadores, 14 links internos, 13 externos e nenhum aviso de resolução.

A capa fotográfica apresenta Casa do Lago. A identificação do autor e da edição ocupa a faixa superior. O QR fecha o volume junto aos dados de contato. A [folha da edição completa](docs/portfolio-rc3/sheets/rc3-01.jpg) permite examinar a sequência, do sumário ao colofão. A [direção de arte](PORTFOLIO_RC3_ART_DIRECTION.md) reúne as três opções de capa, as escalas tipográficas e as margens adotadas.

## Do diagnóstico à implementação

A [auditoria visual](PORTFOLIO_RC3_EDITORIAL_AUDIT.md) identificou uma causa comum para fichas isoladas e listas de documentos em páginas quase vazias. O paginador traduzia os blocos de leitura em unidades de página antes de considerar quanto espaço cada um exigia. A RC3 agrupa o material por projeto, mede o texto e testa divisões de espaço para as imagens. A escolha leva em conta o formato físico e o perfil da edição.

| Área em `main-site` | Alteração e responsabilidade |
|---|---|
| `lib/portfolio/engine/editorial-resolver.js` | Expõe a orientação de recorte da mídia ao fluxo de publicação. Mantém as fontes de conteúdo e créditos. |
| `lib/portfolio/publication/composition.js` | Avalia aberturas, continuações, dípticos e trípticos. Mantém o vínculo entre texto, imagens e documentos do projeto. |
| `typography.js`, `layout-engine.js` e `paginator.js` no mesmo diretório | Resolvem escalas, linhas, posições em milímetros, fólio e destinos do índice. As sete edições estabilizaram o sumário em duas passagens. |
| `presets.js`, Export Studio e dicionários PT, EN e FR | Permitem escolher a capa, as divisórias anuais e os códigos de projeto. A prévia e a impressão recebem a mesma configuração. |
| `publication-renderer.jsx`, `portfolio-publication.css` e `pdf-generator.js` | Usam as mesmas caixas e quebras de linha. O PDF mantém texto pesquisável, fontes incorporadas, links e marcadores. A codificação das URIs preserva parênteses nos nomes dos arquivos. |
| `scripts/` e `tests/portfolio-rc3.test.mjs` | Direcionam a geração e as evidências à pasta da RC3 e acrescentam 13 testes aos 39 da RC2. |

O [contrato de composição](PORTFOLIO_RC3_COMPOSITION_ENGINE.md) descreve a avaliação dos candidatos e os casos de continuação. A saída continua usando pdf-lib, fontkit e a otimização de imagens da RC2. Nenhuma nova dependência foi introduzida. A base de projetos, Home, Projetos, Built-ins e a apresentação da revista foram preservados.

## Resultado comparativo

O [relatório antes e depois](PORTFOLIO_RC3_BEFORE_AFTER_REPORT.md) reúne as sete edições, folhas das duas versões, três provas intermediárias e nove comparações ampliadas. A soma caiu de 236 para 138 páginas, redução de 41,5%. A quantidade de imagens distintas foi mantida em cada referência. Foram registradas 45 aberturas integradas. As páginas de projeto sem imagem caíram de 62 para zero, incluindo 23 páginas dedicadas apenas a documentos. Essa contagem serve para localizar fragmentação. A avaliação do espaço em branco e do equilíbrio de cada prancha exige inspeção visual.

## Reprodução e validação

Na pasta `main-site`, executar em sequência os comandos abaixo. A geração grava as referências e as capas em [docs/portfolio-rc3](docs/portfolio-rc3), preservando os PDFs da RC2.

```powershell
npm run audit:assets
npm test
npm run lint
npm run build
npm run generate:pdfs
npm start -- -p 3102 -H localhost
```

Com o servidor ativo, executar `npm run qa:e2e` e depois `npm run qa:pdfs` em outro terminal na mesma pasta. Essa ordem inclui o download e a impressão do navegador na inspeção. As folhas das provas intermediárias e as montagens comparativas documentam esta revisão e ficam separadas das saídas regeneradas pelos comandos.

A auditoria validou 81 referências. Os 52 testes passaram, o build gerou 72 páginas estáticas e o ensaio Chromium cobriu seis tamanhos de tela. Os 51 destinos HTTP distintos dos PDFs responderam com sucesso no servidor local. Em Selected Works, HTML, impressão e arquivo binário coincidiram em 15 páginas. O [manifesto](docs/portfolio-rc3/rc3-pdf-manifest.json) registra os parâmetros de cada edição. O [relatório de validação](PORTFOLIO_RC3_VALIDATION_REPORT.md) apresenta as evidências e diferenças de tamanho entre os renderizadores.

## Condições de uso

A foto fornecida de Solaris atinge 102 e 103 ppi nas referências A3. Para impressão de alta resolução, convém substituir a fonte por uma imagem maior e conferir os traços finos em prova física. Os documentos técnicos originais permanecem acessíveis por links. A conferência dos destinos foi local e a avaliação visual foi feita em tela. A aprovação estética final e a prova em papel permanecem em aberto.

O [guia editorial](PORTFOLIO_EDITORIAL_GUIDE.md) orienta a curadoria e o [guia de exportação](PORTFOLIO_EXPORT_GUIDE.md) descreve as opções do Studio. A entrega está no diretório de trabalho da branch RC3, sem merge ou deploy.
