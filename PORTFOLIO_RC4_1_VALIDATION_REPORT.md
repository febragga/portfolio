# Portfólio RC4.1 · Validação

16 de dezembro de 2026 · Windows · Node 22.14.0 · servidor local de produção · Chromium 159.0.8154.107 e WebKit 27.2 do Playwright

**15 PASS · 2 PARTIAL · 0 FAIL · 0 NOT TESTED** nos 17 critérios. As pendências são a experiência tátil real e a fluidez em GPU móvel. A inspeção visual foi amostral.

[Assistir à gravação com contatos simulados](docs/portfolio-rc4-1/touch.webm) · [Relatório técnico e comandos](PORTFOLIO_RC4_1_TECHNICAL_REPORT.md)

## Critérios de aceite

| ID | Resultado | Evidência |
| --- | --- | --- |
| CAM-01 | PASS | [Zoom alterado durante a dobra](docs/portfolio-rc4-1/continuity-chromium.json) sem abortar o destino |
| CAM-02 | PASS | Mesma matriz CSS antes e após o passo adjacente. [Página 086 a 140%](docs/portfolio-rc4-1/continuity-chromium.json) em retrato, paisagem e três idiomas |
| CAM-03 | PASS | 48 combinações físicas por motor, até 400%. [Chromium](docs/portfolio-rc4-1/matrix-chromium.json) e [WebKit](docs/portfolio-rc4-1/matrix-webkit.json) |
| CAM-04 | PASS | Doze níveis em Largura em cada motor, mais Largura imersiva a 140% |
| INT-01 | PASS | [Pan, pinça, borda e cancelamento](docs/portfolio-rc4-1/capture-chromium.json). [Segundo dedo durante a dobra, lightbox e pointercancel](docs/portfolio-rc4-1/conflicts-chromium.json) |
| INT-02 | PARTIAL | [Contatos via Chromium](docs/portfolio-rc4-1/touch.webm) em paisagem e [swipe em página individual](docs/portfolio-rc4-1/rc4-regression.json). Falta o toque físico |
| VOL-01 | PASS | [Duas pilhas procedurais](PORTFOLIO_PHYSICAL_BOOK_VOLUME.md) com capas, estratos, sombras e lombada |
| VOL-02 | PASS | [Início](docs/portfolio-rc4-1/start.jpg), [meio](docs/portfolio-rc4-1/middle.jpg), [fim](docs/portfolio-rc4-1/end.jpg) e teste com 2.000 faces |
| VOL-03 | PASS | [Arraste a 45%](docs/portfolio-rc4-1/transfer.jpg), [medição e retorno das pilhas](docs/portfolio-rc4-1/capture-chromium.json) |
| VOL-04 | PASS | Pilhas descendentes do mesmo livro transformado. [Ajustes em sete janelas paginadas](docs/portfolio-rc4-1/rc4-regression.json) |
| IMM-01 | PASS | [Barra oculta](docs/portfolio-rc4-1/immersive.jpg) após swipe, pinça, pan, avanço lateral e teclado |
| IMM-02 | PASS | [Overlay](docs/portfolio-rc4-1/overlay.jpg) sem alteração da caixa. [Solicitação durante a virada](docs/portfolio-rc4-1/conflicts-chromium.json) preserva o destino |
| THEME-01 | PASS | Mesma fotografia em [claro](docs/portfolio-rc4-1/light.jpg) e [escuro](docs/portfolio-rc4-1/dark.jpg). Troca durante arraste |
| PERF-01 | PARTIAL | Mediana e p95 estáveis. Primeiro giro acima do orçamento de quadro. Falta medir a apresentação em dispositivo físico |
| REG-01 | PASS | [Rolagem por teclado e smartphone](docs/portfolio-rc4-1/rc4-regression.json). Código de Leitura preservado |
| REG-02 | PASS | [Nove PDFs](docs/portfolio-rc4-1/publication.json) e [impressão, exportação e rotas](docs/portfolio-rc4-1/site-regression.json) |
| REG-03 | PASS | [222 duplas verificadas](docs/portfolio-rc4-1/rc4-regression.json) com tolerância de 2 px nas caixas editoriais, excluídos panoramas de duas janelas. Sem falhas na amostra visual |

## Matriz de zoom e entrada

Cada linha da matriz completa percorreu **50, 75, 90, 99, 100, 101, 110, 125, 140, 150, 200 e 400%**. O teste aplica Ctrl + roda sintética para obter o valor exato. Um observador registra a fase de animação, confere o modo físico e verifica a posição após o commit. A janela de 1180 × 820 tem toque habilitado. Manual corresponde a zoom sobre a base Dupla, com navegação por teclado. A execução de gestos multitoque usa o protocolo do Chromium.

| Cenário | Entrada | Resultado |
| --- | --- | --- |
| Dupla 90% | Swipe | PASS |
| Dupla [100%](docs/portfolio-rc4-1/flip-100.jpg), [101%](docs/portfolio-rc4-1/flip-101.jpg) e 125% | Próxima | PASS |
| Dupla [140%](docs/portfolio-rc4-1/flip-140.jpg) | Anterior | PASS |
| Dupla 200% | Arraste na faixa direita com a borda cortada | PASS |
| Largura 75% e 100% | Próxima | PASS |
| Largura 140% | Anterior | PASS |
| Manual 200% | Arraste central e pinça em sequência | PASS |
| Imersão 100% | Swipe sem exibir a barra | PASS |
| Imersão 140% | Próxima e teclado sem exibir a barra | PASS |
| Imersão 140% e 200% | Solicitação explícita em repouso e durante a dobra | PASS |
| Slide e movimento reduzido a 400% | Botões | PASS |

Uma primeira execução WebKit expirou ao procurar a fase transitória em Página a 150%. A causa daquele evento ficou indeterminada. Duas execuções seguintes registraram a mudança com MutationObserver e concluíram os 48 casos.

O ensaio imersivo revelou um caso adicional no Chromium. Imediatamente após pan, o botão recebia os eventos de pressão e soltura sem receber o clique. Após a correção, [quatro sequências consecutivas](docs/portfolio-rc4-1/conflicts-chromium.json) alternaram avanço e retorno a 200% sem pausa programada entre arraste e toque. Em Instant, um toque avançou uma única dupla.

## Desempenho

Seis viradas entre capa e sumário, versão inglesa, Chrome headless, 1440 × 900, sem gravação simultânea. O relógio de `requestAnimationFrame` foi amostrado durante a fase física em cada versão.

| Versão | Intervalos | Mediana | p95 | Máximo | Acima de 33,4 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| [RC4](docs/portfolio-rc4-1/before/performance.json) | 333 | 8,3 ms | 8,7 ms | 70,6 ms | 2 |
| [RC4.1 antes do ajuste de toque rápido](docs/portfolio-rc4-1/after/performance.json) | 333 | 8,3 ms | 8,7 ms | 51,7 ms | 1 |
| [RC4.1 final](docs/portfolio-rc4-1/final/performance.json) | 335 | 8,3 ms | 8,7 ms | 81,5 ms | 1 |

Os intervalos longos ocorreram no primeiro giro. O máximo final superou a referência em 10,9 ms. A variação entre partidas frias impede concluir se houve regressão nessa etapa. Do segundo ao sexto giro o máximo final foi 9,1 ms. Os callbacks medem cadência de execução. A apresentação efetiva de quadros pelo monitor continua fora desta medição.

## Regressão e ferramentas

- 60/60 testes Node. Lint do aplicativo e ESLint de lib, scripts e testes sem avisos. Build com 75/75 páginas.
- Auditoria de ativos com 96 referências válidas, nenhuma quebrada e duas abaixo da resolução padrão de impressão.
- [Suíte da RC4](docs/portfolio-rc4-1/rc4-regression.json) com oito cliques e um único avanço, interrupção em resize, comandos de teclado, fullscreen, slide, navegação instantânea, seleção de projetos, miniaturas, links, zoom no cursor e rolagem nativa. A varredura de caixas usa movimento reduzido para isolar layout.
- [QA do site](docs/portfolio-rc4-1/site-regression.json) com 90/90 URLs locais, seis viewports e seis rotas externas ao leitor. Selected Works com 15 páginas em HTML, impressão Chromium e PDF binário, 27 imagens e zero sobreposições reportadas.
- Sete edições de referência produzidas em diretório temporário. [Nove arquivos inspecionados](docs/portfolio-rc4-1/publication.json) sem páginas vazias.

## Revisão humana pendente

1. No Safari do iPad e no Chrome de um tablet Android, partir de uma sessão fria. Registrar o primeiro giro e uma sequência em 100%, 101%, 140% e no limite, com imagens técnicas e panorâmicas.
2. A 200%, deslocar o centro e tentar virar pela borda em ambos os sentidos. Tocar em Próxima imediatamente após soltar o pan. Conferir conflitos com o gesto de voltar do sistema e com a seleção de texto.
3. Introduzir o segundo dedo durante uma dobra e girar o aparelho. Conferir escala, retorno da folha, orientação, áreas seguras e a recuperação dos controles com VoiceOver ou TalkBack.
4. Conferir nos dois temas se os estratos continuam visíveis sem competir com os desenhos. Revisar também o verso neutro da janela individual.

WebKit no Windows e janelas com toque simulado não equivalem ao Safari no iPad ou a hardware móvel.
