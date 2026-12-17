# Portfólio RC4.1 · Câmera e virada

## Diagnóstico da RC4

A revisão partiu de `3e10b63`. [PortfolioExperience](main-site/app/components/portfolio/reader/portfolio-experience.jsx) conserva o índice da página lógica. [usePortfolioNavigation](main-site/app/components/portfolio/hooks/use-portfolio-navigation.js) resolve o hash, o modo responsivo e a âncora. A troca entre dupla e página mantém a instância de MagazineMode. A folha e o contador usam chaves próprias. A troca de dupla não desmontava a câmera.

| Caminho na RC4 | Consequência observada no código | Correção |
| --- | --- | --- |
| `useCamera` incluía índice, escala base, altura, imersão e modo numa chave do estado salvo | Mudar a dupla tornava a posição inválida e selecionava zoom 1 | Estado independente do índice e centro relativo ao livro |
| `camera.panning ? 'instant' : selectedMode` | Qualquer excesso de meia unidade no limite de pan podia retirar a animação. Em Largura o excesso vertical aparece até abaixo de 100% | Pan participa da decisão de gesto. O motor recebe a preferência de movimento |
| Escala efetiva dentro de `viewport` | Um zoom durante a virada acionava o descarte da transação | A identificação da janela inclui apenas a caixa medida e a quantidade de páginas visíveis |
| `widthFit && !immersive` | Entrar em imersão trocava a base | Largura continua selecionada e disponível no overlay |
| Teclado cancelava a virada e chamava `commit` diretamente | Avanço sem dobra | Setas e Page Up/Down passam por `turn.start`. Home, End e saltos editoriais vão direto ao destino |
| Página individual forçava Slide | O modo físico ficava indisponível nessa vista | A dobra original usa um verso neutro que sai pela lateral da janela individual |

## Contrato implementado

[useCamera](main-site/app/components/portfolio/magazine/use-camera.js) mede a área útil com ResizeObserver. A geometria editorial continua em unidades de 630 × 891 por face. A largura recebe duas folgas de 19 e a altura duas de 14. O espaço reservado é constante no percurso.

- **Dupla e Página** usam o menor quociente entre dimensão útil e dimensão externa do livro.
- **Largura** usa apenas o quociente horizontal e alinha o topo enquanto o leitor não desloca a câmera.
- **Manual** é um multiplicador de 0,5 a 4 sobre a base selecionada. O visor apresenta 100 vezes esse multiplicador. O clique no percentual, a tecla 0 ou uma troca explícita de ajuste restaura a base.
- **Pan** armazena o deslocamento como fração das dimensões escaladas. O controlador projeta e limita as coordenadas na caixa disponível. A pinça mantém o centro dos dedos como referência. A roda com Ctrl ou Meta usa o cursor.
- **Persistência** mantém zoom e pan em memória durante a leitura. Na saída, a câmera é salva em `sessionStorage` para sobreviver à remontagem da rota de idioma na mesma aba. A preferência de ajuste e de movimento permanece no armazenamento local da RC4. O leitor funciona com armazenamento bloqueado.

A transformação única de `.mg-book` engloba volume, conteúdo, verso e sombras. A janela de `.mg-surface` contém a dobra. A de `.pf-mag-folio` recorta o conjunto ampliado. O corte de parte de uma folha em zoom alto é intencional.

## Verificação

Os registros de [Chromium](docs/portfolio-rc4-1/matrix-chromium.json) e [WebKit](docs/portfolio-rc4-1/matrix-webkit.json) identificam o modo de animação durante a transação, verificam destino, percentual e a transformação CSS da câmera. Veja as viradas a [100%](docs/portfolio-rc4-1/flip-100.jpg), [101%](docs/portfolio-rc4-1/flip-101.jpg) e [140%](docs/portfolio-rc4-1/flip-140.jpg).
