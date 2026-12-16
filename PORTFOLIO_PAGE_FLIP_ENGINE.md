# Virada de páginas · RC4

[Motor](main-site/app/components/portfolio/magazine/use-page-turn.js) · [Entrada](main-site/app/components/portfolio/magazine/use-camera.js) · [Renderizador](main-site/app/components/portfolio/magazine/magazine-mode.jsx)

## Escolha

A análise partiu do HTML editorial estático, com texto selecionável, desenhos em resolução original, links e vídeo.

| Alternativa | Avaliação |
| --- | --- |
| Rotação CSS 3D de uma folha | Boa ancoragem na lombada. Uma placa rígida não acompanha o canto. |
| Web Animations API | Adequada para uma sequência predefinida. O arraste teria de sincronizar máscara, duas faces e sombras ao inverter. |
| SVG e máscaras | Permitem recortes vetoriais. O polígono diagonal atual cabe em `clip-path` diretamente sobre o DOM. |
| Bibliotecas de flip | Um segundo controlador de páginas exigiria conciliar índices, portais e acessibilidade. A implementação local usa a navegação já existente. |
| Canvas e WebGL | Uma malha pode representar curvatura contínua. Exige texturas correspondentes ao HTML localizado, invalidação por tema e gerenciamento adicional de memória. |
| Geometria da dobra no DOM | Escolhida pela correspondência entre a página em repouso e as faces durante a virada. Usa dois recortes, rotação, translação e gradientes. |

## Geometria

Com progresso `t` de 0 a 1, o centro da dobra fica a `630 × (1 − t)` da lombada. A inclinação é `±0,124 × sen(πt)` radianos. Direção e canto definem o sinal. A interseção com o alto e o pé da folha estabelece máscaras complementares. Ao avançar, a direita atual cede lugar à direita seguinte. O verso impresso é a esquerda seguinte. Ao voltar invertem-se os lados. A outra página permanece parada.

A composição de duas reflexões resulta em rotação pelo dobro do ângulo, com translação calculada em relação à lombada. Isso mantém a orientação das letras. A largura da sombra própria e da projetada acompanha a elevação estimada. A câmera fica estável. O efeito é uma dobra plana progressiva com iluminação para sugerir volume. O papel não tem curvatura contínua de malha nem dinâmica de material.

## Ciclo de vida

| Estado | Comportamento |
| --- | --- |
| `idle` | Está montada somente a vista atual. |
| `preparing` | Reserva um único destino, monta a próxima vista inerte e invisível e aguarda `decode()`. O prazo de 850 ms faz um corte direto se a navegação foi confirmada ou cancela o gesto pendente. |
| `dragging` | Mantém o progresso entre 0 e 1. O deslocamento horizontal é relativo à largura visual. Uma pinça cancela a dobra. |
| `animating` | Completa o restante a partir do ponto corrente. Física leva nominalmente 475 ms e Slide, 225 ms. O avanço por callback é limitado a 40 ms para reduzir saltos após travamentos. |
| `cancelling` | Recolhe a dobra ou descarta imediatamente as camadas se o contexto mudou. |
| `committing` | Encerra RAF e timeout. O React troca a página e remove a transição na mesma atualização. Hash e preferência acompanham o destino. Volta ao repouso. |

Não há fila. Enquanto uma virada está reservada, novos cliques sequenciais são ignorados. Saltos, teclado, alterações de tamanho, contexto ou modo, diálogo, perda de foco e suspensão da aba invalidam a transação anterior. Cada callback verifica se ainda detém a transação. O limiar de confirmação é 32% ou um gesto com mais de 54 px e velocidade média superior a 0,55 px/ms.

O modo de uma página usa Slide ao receber a preferência Física. A ausência de suporte ao recorte ou quatro intervalos acima de 55 ms na mesma animação física selecionam Slide nas próximas viradas dessa montagem. Movimento reduzido, teclado, saltos e navegação com pan ativo dão acesso direto ao destino.

## Revisão de movimento

| Antes | Depois | Motivo |
| --- | --- | --- |
| Folha vazia e transição do spread inteiro | `use-page-turn.js:9`, duas faces reais e sombra da dobra | Preservar orientação, ordem e continuidade. |
| Índice alterado no início | `use-page-turn.js:47`, transação e commit único | Impedir concorrência e permitir recuo. |
| Movimento também no teclado | `magazine-mode.jsx:136`, salto direto | Evitar espera em entradas repetidas. |
| Progresso dependente de uma janela de tempo fixa | `use-page-turn.js:69`, passos limitados | Evitar atravessar o meio da dobra de uma vez após uma pausa. |

**Parecer de movimento · aprovação visual final pendente.** A identificação das páginas, reversão e redução de movimento passaram no Chromium. O primeiro giro ainda apresentou picos. As máscaras podem exigir pintura. O teste sem recorte ainda registrou atraso no primeiro giro. O experimento não isolou uma única causa. Não há medição de GPU ou de hardware móvel real. Ver [validação](PORTFOLIO_RC4_VALIDATION_REPORT.md).

[Virada](docs/portfolio-rc4/flip.gif) · [Arraste](docs/portfolio-rc4/curl.gif) · [Cancelamento](docs/portfolio-rc4/cancel.gif) · [Slide](docs/portfolio-rc4/slide.gif) · [Imersão](docs/portfolio-rc4/immersive-turn.gif)
