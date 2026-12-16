# Arquitetura da revista · RC4

## Unidade de leitura

`PortfolioDocument` continua sendo a origem dos dados. O [Spread Builder](main-site/lib/portfolio/engine/spread-builder.js) pede ao [resolver de páginas](main-site/lib/portfolio/engine/magazine-layout.js) pares de frames. Só então atribui sequência, identificadores, lados, fólios e referências. Uma segunda passagem resolve os destinos do sumário. O leitor achata `spread.pages` uma única vez por documento.

| Contrato | Responsabilidade |
| --- | --- |
| `spread` | Mantém projeto, capítulo, âncoras, diagnóstico, família, bloco e encerramento. Continua compatível com as consultas anteriores. |
| `page` | `id` deriva do bloco e do lado. `anchorId` usa o destino original, com `~r` à direita. `projectId`, `number`, `side` e `spreadIndex` relacionam folha e origem. `geometry`, `frame`, `assets` e `fullBleed` controlam o desenho. |
| `frame` | Identifica a função editorial e guarda os textos, referências, fichas e grupos usados naquele lado. Legendas e links vêm dos assets e do bloco de origem. |
| `MagazinePage` | Renderiza HTML, listas, ficha, prancha e links. Reutiliza `PortfolioMediaPlate`, o player, o fallback e o índice do lightbox. |

A capa mantém o díptico autoral. O título é a página 001 e a foto de Matriz ocupa a 002. A capa individual é a primeira página dessa mesma abertura. Na convenção digital existente as ímpares ficam à esquerda. A última dupla contém colofão e créditos. A edição atual fecha em 74 duplas e 148 páginas, inclusive em inglês e francês.

O índice agrupa capítulos e reserva duas unidades para o cabeçalho e uma por entrada, com limite de 14 por página e dez projetos por grupo. Um grupo adicional repete o título anual. Cada manifesto também admite continuações. O algoritmo respeita os dados atuais. Títulos excepcionalmente longos e fichas com valores extensos merecem nova prova visual quando o acervo mudar.

O texto usa a métrica Geist de `wrapEditorialLines` da RC3 somente para leitura. As fichas, parágrafos e lotes de imagens admitem continuações. Aberturas e pranchas únicas usam a folha companheira para identificação. Dípticos e suítes distribuem a mídia entre páginas. Desenhos usam `contain`. A capa permite recorte. Um panorama autorizado, sem texto ou documento concorrente, usa duas janelas contíguas da mesma imagem. Nenhum desenho técnico ou de pesquisa recebe essa permissão. No modo individual cada lado mostra seu recorte e o lightbox abre a imagem completa.

## Câmera e interação

Cada folha mede 630 × 891 unidades CSS, na razão 210 × 297. São seis colunas, intervalo de 16, margem externa de 46, interna de 56, superior de 44 e inferior de 42. A faixa protegida de 32 unidades está contida na margem interna. A dupla mede 1.260 × 891. O encontro das folhas tem uma sombra local discreta.

O contêiner flexível desconta cabeçalho, ferramentas, rodapé do leitor, margens e áreas seguras. `ResizeObserver` mede o espaço restante. A escala é o menor quociente entre espaço e dimensão canônica nos dois eixos. O modo largura usa apenas o quociente horizontal e começa no topo. Zoom de 50% a 400% é relativo ao encaixe selecionado. Pan limitado ao excesso de cada eixo, pinça e roda com Ctrl ou ⌘ sobre o palco alteram a câmera. O zoom do navegador pelo teclado permanece disponível.

Na imersão o menu superior e as setas flutuam, e o progresso ocupa uma faixa inferior fixa. O encaixe automático volta ao sair do modo largura para a imersão. A tela cheia usa a raiz do documento para conservar os portais dos diálogos.

## Posição e memória

A posição canônica é a página individual. Trocar a câmera preserva inclusive a página da direita. O índice da dupla vem da página ativa. Uma navegação sequencial em dupla seleciona a primeira página do próximo par. O hash explícito tem precedência sobre a retomada local. Na falta do ID salvo tenta-se o projeto. A posição é tão estável quanto os IDs dos blocos de origem, que podem mudar com uma reordenação interna do projeto.

`fb-portfolio-view-mode` e `fb-portfolio-last-anchor` mantêm os contratos anteriores. `fb-magazine-position` guarda ID e projeto. `fb-magazine-settings` guarda transição e ajuste à largura. Pan, ampliação temporária, imersão e fullscreen não são restaurados. O modo de leitura mantém seu rastreamento por rolagem.

O cache de páginas é a lista leve de descritores memorizada. Apenas a vista atual e, durante a transição, o destino montam HTML. Imagens das duas duplas vizinhas são preparadas com prioridade baixa e decodificação antecipada. A janela descarta referências e retira a URL de solicitações pendentes ao mudar. O navegador decide a retenção dos bytes e o cancelamento efetivo. Miniaturas são carregadas sob demanda no diálogo.
