# Portfólio RC4.1 · Volume físico

[Início](docs/portfolio-rc4-1/start.jpg) · [Meio](docs/portfolio-rc4-1/middle.jpg) · [Fim](docs/portfolio-rc4-1/end.jpg) · [Dobra parcial](docs/portfolio-rc4-1/transfer.jpg) · [Gravação](docs/portfolio-rc4-1/touch.webm)

## Como contar o papel

O [construtor da publicação](main-site/lib/portfolio/engine/spread-builder.js) entrega pares completos, inclusive capa, sumário, continuações e colofão. O modelo visual trata a primeira face esquerda e a última direita como as faces internas das capas. A direita 002 e a esquerda 003 são frente e verso da primeira folha que passa pela lombada. A dupla inicial está aberta.

[book-volume.js](main-site/app/components/portfolio/magazine/book-volume.js) percorre a sequência de lados uma vez por publicação. Cada transição de direita para esquerda acrescenta uma folha virável. A edição medida tem 148 faces visíveis, 73 folhas viráveis e duas faces internas das capas. A vista individual consulta a mesma sequência. Avançar da esquerda para a direita da mesma dupla conserva as pilhas. Avançar para a esquerda seguinte transfere uma folha. Adicionar um projeto ou uma continuação altera a sequência automaticamente.

## Parâmetros

| Grandeza local | Valor | Aplicação |
| --- | --- | --- |
| Mínimo e máximo | 1,5 e 17 | Limites da espessura por pilha |
| Passo nominal | 0,2 | Reduzido a (máximo − mínimo) / folhas quando necessário |
| Capa | 2,2 | Contorno de cada pilha |
| Projeção lateral e vertical | 0,84 e 0,52 | Deslocamento para fora e para baixo |
| Estratos | 1 em 3, tinta a 21% | Gradientes repetidos nas superfícies lateral e inferior |
| Curvatura e opacidade | 7 e 0,96 | Encontro com a lombada e densidade do conjunto |
| Sombras | `--contact`, `--ambient` | Valores distintos em cada esquema de cor |

Os [estilos](main-site/styles/portfolio-magazine.css) usam a superfície e a tinta do site com mistura de 12% para a borda e 39% para a capa. A caixa de volume fica atrás da superfície editorial, fora do recorte da folha em movimento. Ela é decorativa e ignora eventos. Nenhum filtro é aplicado às fotografias. Compare [Matriz em claro](docs/portfolio-rc4-1/light.jpg) e [em escuro](docs/portfolio-rc4-1/dark.jpg).

## Sincronização

A mesma função `paint` da [Page Flip Engine](main-site/app/components/portfolio/magazine/use-page-turn.js) recebe o progresso do arraste ou da acomodação. Para posição inicial A, destino B e progresso p, a posição é A + (B − A) × p. O lado esquerdo recebe essa quantidade e o direito recebe o complemento. A soma das espessuras é constante. Só dois elementos recebem `translate3d` por quadro. As referências são obtidas ao iniciar a transação.

O retorno usa a curva de cancelamento existente. Uma interrupção limpa a animação e repõe a origem. Um salto direto reposiciona ambas as pilhas antes da pintura. O envelope de enquadramento usa a espessura máxima dos dois lados durante toda a sessão.

No [ensaio de arraste](docs/portfolio-rc4-1/capture-chromium.json), a 45% do percurso na dupla 04, a magnitude do deslocamento esquerdo foi de 1,764 a 1,8396 e a direita de 13,020 a 12,9444. A variação de 0,0756 unidade por lado é subpixel, por isso o teste mede as matrizes de transformação além de gravar o gesto. O cancelamento devolveu exatamente os dois valores iniciais. O [teste automatizado](main-site/tests/portfolio-rc4-1.test.mjs) verifica também uma publicação sintética de 2.000 faces.
