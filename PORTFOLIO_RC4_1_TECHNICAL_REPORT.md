# Portfólio V1.0-RC4.1 · Relatório técnico

Base local `3e10b63` em `main`. Alterações no leitor paginado, em seus estilos e na automação de QA. Sem merge, publicação ou mudanças nos arquivos editoriais, projetos, PDFs distribuídos ou componentes de Leitura.

## Arquitetura auditada

| Responsabilidade | Implementação |
| --- | --- |
| Publicação | `buildSpreadsFromDocument` cria pares com faces identificadas. `PortfolioExperience` conserva `pageIndex` e fornece as páginas linearizadas |
| Dupla e página | A função `sheet` de [MagazineMode](main-site/app/components/portfolio/magazine/magazine-mode.jsx) monta uma ou duas instâncias de [MagazinePage](main-site/app/components/portfolio/magazine/magazine-page.jsx). A dupla é um agrupamento de dados e DOM, sem componente MagazineSpread separado |
| Câmera | [useCamera](main-site/app/components/portfolio/magazine/use-camera.js) mede somente o visor. A matriz no livro move todas as camadas |
| Intenção | [useGestures](main-site/app/components/portfolio/magazine/use-gestures.js) decide entre toque, seleção, pan, pinça e virada. Atalhos e botões usam o mesmo motor para o passo adjacente |
| Animação | [usePageTurn](main-site/app/components/portfolio/magazine/use-page-turn.js) mantém uma transação ativa e no máximo uma dupla entrante. A função `fold` e a geometria original permanecem intactas |
| Material | [book-volume](main-site/app/components/portfolio/magazine/book-volume.js) calcula as posições por face e atualiza duas camadas no mesmo quadro da dobra |
| Imersão | [useImmersiveControls](main-site/app/components/portfolio/magazine/use-immersive-controls.js) separa a solicitação de interface das interações editoriais |

## Transação e interrupções

O motor sai de `idle` para `preparing`. A entrada aguarda decodificação de imagens por até 850 ms. Expirado esse prazo, a animação prossegue com a superfície disponível. O arraste alimenta `dragging`. Ao soltar, a folha segue para `animating` ou `cancelling`. A confirmação passa por `committing` e atualiza página, URL e posição lógica. O motor retorna a `idle` após limpar estilos e agendamentos.

A transação ignora cliques adicionais até concluir. Troca de geometria do visor, perda de foco, documento oculto, diálogo, salto externo ou alteração de modo invalidam a transação. Uma mudança do multiplicador ou do pan mantém a dobra. Ocultar ou mostrar a barra não altera a geometria.

O atributo `data-fallback` registra a razão da modalidade alternativa. Há também log em desenvolvimento. Movimento reduzido usa Instant. Slide ou Instant podem ser preferências explícitas. A falta de suporte ao polígono de recorte usa Slide. A RC4 memorizava uma única virada com quatro intervalos acima de 55 ms até desmontar. Agora duas viradas físicas confirmadas consecutivas nessa condição autorizam um passo em Slide e uma nova tentativa física no passo seguinte.

## Revisão de movimento

| Antes | Depois | Motivo |
| --- | --- | --- |
| A dobra local com frente e verso já funcionava bem em Dupla | Mesma geometria, curva e duração nominal de 475 ms. Slide mantém 225 ms | Preservar o comportamento aprovado na RC4 |
| Atalhos adjacentes pulavam a dobra | A preferência do leitor também vale para essas teclas | O briefing pede continuidade entre dispositivos. Movimento reduzido e Instant continuam disponíveis |
| O livro recortava todas as camadas durante a virada | A superfície recorta a folha. A pilha usa apenas translação atrás dela | Conter a sombra móvel sem cortar a encadernação |
| A interação de leitura revelava a interface | Entrada por solicitação com opacidade e transformação | Preservar a composição e evitar interrupção visual |

**Parecer técnico** · Aprovado no ambiente automatizado. A primeira virada ainda merece medição em hardware móvel. Os dois elementos de pilha não geram renderização React por quadro. Pan e pinça usam atualizações funcionais de posição. A composição final e o custo do recorte dependem do navegador e da GPU.

## Reprodução local

Em `main-site`, com as dependências instaladas, execute em PowerShell. Use o host localhost também no servidor para manter a reescrita de idioma do Next.

```powershell
$env:PORTFOLIO_QA_DIR = '.next-rc4-qa/rc41'
npm test
npm run audit:assets
npm run lint
.\node_modules\.bin\eslint.cmd lib scripts tests --max-warnings=0
npm run build
npm run generate:pdfs
npm start -- -p 3102 -H localhost
```

Em outro terminal na mesma pasta, com Chrome instalado ou `CHROME_PATH` configurado, execute as etapas abaixo. O WebKit e o FFmpeg do Playwright são usados para a segunda matriz e a gravação. O ensaio de conflitos verifica o vídeo gerado anteriormente.

```powershell
$env:PORTFOLIO_QA_DIR = '.next-rc4-qa/rc41'
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD/.next-rc4-qa/browsers"
node node_modules/playwright-core/cli.js install webkit ffmpeg
node scripts/run-rc4-magazine.mjs interactions matrix scan
node scripts/run-rc4-1.mjs matrix
node scripts/run-rc4-1.mjs matrix --webkit
node scripts/run-rc4-1.mjs continuity
node scripts/run-rc4-1.mjs capture
node scripts/run-rc4-1.mjs conflicts
npm run qa:e2e
npm run qa:pdfs
$env:PORTFOLIO_URL = 'http://localhost:3102/en'
$env:PORTFOLIO_QA_DIR = '../docs/portfolio-rc4-1/after'
node scripts/run-rc4-magazine.mjs performance
```

A matriz e a captura gravam em `docs/portfolio-rc4-1`. Os três JSON de regressão correspondem a `interactions.json`, `evidence/rc3-e2e-results.json` e `evidence/rc3-pdf-inspection-report.json` da pasta de QA. O diretório temporário também contém os PDFs gerados. A comparação anterior foi colhida antes das mudanças no build local da RC4.

Consulte os relatórios de [câmera](PORTFOLIO_RC4_1_CAMERA_REPORT.md), [volume](PORTFOLIO_PHYSICAL_BOOK_VOLUME.md), [interação](PORTFOLIO_IMMERSIVE_INTERACTION_REPORT.md) e [validação](PORTFOLIO_RC4_1_VALIDATION_REPORT.md).
