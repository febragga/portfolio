# Portfólio RC4.1 · Interação imersiva

## Recuperar os controles

Toque no pequeno traço central no topo. Em computador, leve o cursor sem pressionar botões aos 16 px superiores ou use Tab para acessar os controles. Escape sai da imersão. As setas laterais permanecem disponíveis com contraste reduzido para avançar e voltar sem abrir a barra.

[Barra oculta](docs/portfolio-rc4-1/immersive.jpg) · [Controles sobrepostos](docs/portfolio-rc4-1/overlay.jpg) · [Gravação dos gestos](docs/portfolio-rc4-1/touch.webm)

## Causa e correção

A RC4 ligava `pointerdown`, `pointermove`, `keydown` e `focusin` de toda a janela à mesma função de exibição. Um arraste ou uma tecla de navegação reativava a interface antes da conclusão da virada. A barra já tinha posição absoluta.

[useImmersiveControls](main-site/app/components/portfolio/magazine/use-immersive-controls.js) inicia a imersão com controles visíveis. Após 2,1 segundos de inatividade a barra recebe o estado oculto. O temporizador aguarda o fim de uma pressão, do foco visível, da presença do mouse na barra ou de um seletor aberto. Os ouvintes de soltura na janela só encerram uma pressão iniciada na própria barra. A navegação editorial não chama a função de exibição.

A transição usa opacidade e deslocamento vertical de 6 px em 160 ms. Movimento reduzido desliga a transição. O espaço de leitura independe da visibilidade. A [verificação de geometria](docs/portfolio-rc4-1/capture-chromium.json) compara a caixa completa da revista imediatamente antes da solicitação e após a entrada do overlay na mesma página e no mesmo zoom.

## Resolução de intenção

[useGestures](main-site/app/components/portfolio/magazine/use-gestures.js) registra os ponteiros da área de leitura e conserva a intenção escolhida durante o contato.

| Entrada | Ação |
| --- | --- |
| Segundo contato | Cancela o arraste de folha em curso, captura os ponteiros e usa distância e centro para zoom. O dedo restante não vira a página |
| Movimento inferior a 6 px | Aguarda intenção. O toque mantém os controles, links e inspeção de imagens |
| Borda visível | Até 7,5% da largura, limitados a 42 px. Um arraste horizontal para dentro inicia a dobra |
| Borda cortada | Faixa interna de 28 px naquele lado do visor. Arraste vertical continua disponível para pan |
| Centro com excesso de conteúdo | Pan nos eixos disponíveis |
| Centro enquadrado com toque | Swipe quando a componente horizontal supera 1,3 vez a vertical |
| Soltura da folha | Confirma após 32% da largura útil ou depois de 54 px com velocidade acima de 0,55 px/ms |
| Seleção existente, vídeo ou formulário | Preserva a interação correspondente. Diálogos bloqueiam os comandos da revista |

O recorte e `touch-action: none` ficam limitados ao visor. A captura após o reconhecimento do arraste evita abrir uma imagem ao soltar. A experiência mantém a política da RC4 de impedir seleção de texto enquanto o pan está ativo. A rolagem nativa de Leitura continua independente.

Nos botões Anterior e Próxima, um toque primário com deslocamento inferior a 12 px aciona a navegação na soltura. O botão descarta o clique de compatibilidade correspondente. Isso cobre a sequência de pan seguido imediatamente de toque, na qual o Chromium às vezes omitia o clique. Mouse e teclado mantêm a ativação por clique.

## Revisão em dispositivo

A [gravação](docs/portfolio-rc4-1/touch.webm) usa contatos enviados pelo protocolo do Chromium. Os círculos azuis identificam os pontos de contato e existem somente no teste. Verificar manualmente a zona lateral junto aos gestos de voltar do sistema, toques rápidos após pan, conforto do controle superior, rotação com barras móveis do Safari e uso de VoiceOver ou TalkBack.
