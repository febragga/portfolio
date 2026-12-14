# Portfólio RC3 · Composição adaptativa

## Fluxo e contrato

1. `buildPublicationDocument` aplica filtros de edição, idioma e curadoria ao `buildPortfolioDocument`. A seleção vazia produz zero projetos e desabilita a exportação no Studio. O documento resultante fornece as únicas imagens elegíveis, inclusive para capa e miniaturas.
2. `composeProject` reúne conteúdo dentro de um projeto. Preserva a ordem da mídia dos blocos e a seleção compacta do resolvedor. Na extensão padrão ou ampliada, relê o texto integral localizado do projeto canônico quando faltam blocos para todos os parágrafos. Em curadoria manual, usa a sequência de imagens e os textos das seções. O empacotamento pode mudar a página em que aparecem.
3. O motor mede referências e reserva linhas no rodapé antes de compor a mancha. PDFs e vídeos viram links. Uma lista acima de 22% da altura útil entra no fluxo de texto. A última folha recebe o encerramento e as referências usuais.
4. `flowCopy` usa avanços Geist e métrica monoespaçada, tracking, entrelinha e espaços por estilo. Uma quebra interna preserva pelo menos duas linhas em cada trecho. Linhas, estilo e origem vertical ficam gravados na caixa. Se o segundo parágrafo ligado à imagem seguinte mede nove linhas ou mais na coluna de referência, acompanha essa imagem.
5. `resolvePageLayout` monta o resultado com `textFrames`, `imageFrames` e `qrFrame`. Cada caixa tem posição e tamanho em mm. `placedWidthMm` e `placedHeightMm` representam a escala da arte. `typeToken`, `lines`, `baselineMm`, `href` e `target` especificam texto e navegação. O sumário usa destinos físicos recalculados em até seis passagens. Na abertura integrada, o mapa do capítulo aponta para seu primeiro projeto.
6. `PublicationPageView` converte posições em porcentagens e pontos em unidades relativas à largura da página. `pdf-generator.js` converte as mesmas coordenadas para pontos a partir do canto inferior esquerdo. Os dois consumidores respeitam as linhas resolvidas. O PDF incorpora subconjuntos pesquisáveis e grava URIs como bytes hexadecimais para preservar os nomes originais.
7. O otimizador dimensiona cada recurso pela maior reprodução. Miniaturas e capa reutilizam o recurso do miolo. Mantêm-se os perfis de qualidade, transparência, alertas por largura, sinal de cancelamento e descarte de URLs temporárias.

## Seleção das páginas

| Família | Aplicação |
|---|---|
| P01–P03 | Capa tipográfica, imagem ou desenho. Escolha explícita ou automática, com fallback tipográfico quando falta mídia compatível. |
| P04 | Sumário com ano, projeto e fólio. Até nove entradas, incluindo anos, admitem miniaturas. |
| P05 | Página anual nas edições completa, acadêmica e impressa com extensão padrão ou ampliada. Demais edições integram a data por padrão. |
| P06, P13 | Abertura com identificação, ficha, texto e imagem. P13 atende projetos com até uma imagem, com continuação se o texto exigir. |
| P07, P08 | Imagem dominante ou continuidade de texto com imagem. |
| P09, P10 | Prancha técnica ou sequência de pesquisa. Comparações em pares recebem prioridade no perfil equilibrado e compacto. |
| P11, P12 | Díptico ou tríptico de imagens, ou prancha mista com desenho. |
| P14 | Encerramento incorporado à última página de conteúdo. |
| P15 | Assinatura, vínculo acadêmico, locais, contato e edição. |

## Heurísticas

Aberturas com imagem comparam quatro larguras laterais e cinco alturas empilhadas. A nota considera a fração ocupada pela arte, orientação, resolução, linhas de título, segunda coluna vazia e custo de uma continuação. Abaixo de 120 ppi para fotos e 200 para desenhos, a composição perde prioridade. Esses limiares orientam a escolha. Os avisos usam os alvos do perfil de saída.

Para o restante, o motor avalia uma, duas ou três imagens consecutivas. Há divisões em linhas ou colunas proporcionais ao aspecto, além de trípticos com destaque de 55% ou 66%. Entram na decisão a área efetiva, a largura mínima do desenho, a presença de conjuntos relacionados, a repetição da geometria e o custo de deixar uma imagem para a próxima página. Na edição técnica, o limite de largura para penalizar desenhos pequenos sobe de 34% para 55% da mancha. A decisão é local e determinística. Empates mantêm a ordem dos candidatos.

As escalas de papel e as regras da edição são independentes. A tela larga atua pelo formato `digital-16-9`, conservando a seleção de projetos do preset. A edição impressa espelha margens. A candidatura usa compactação, seleção dos seis projetos datados e qualidade digital. O controle de extensão já existente evita uma segunda opção redundante de densidade.

## Limites

A pontuação estima legibilidade por dimensões e classe de mídia. Ela não lê cotas dentro de pixels. A escala física de desenhos depende da arte de origem. A aplicação usa os PDFs originais como destinos externos. Importação de páginas vetoriais, conversão CMYK e certificação PDF/X ficam fora desta entrega. O determinismo cobre a composição e seus destinos. Datas de geração, tamanho e codificação variam entre execuções e ambientes.
