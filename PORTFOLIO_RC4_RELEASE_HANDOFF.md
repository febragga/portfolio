# Entrega · Portfólio V1.0-RC4

**Branch** `feat/portfolio-rc4-magazine-experience` · **base** `d901f79` · **estado** alterações locais, sem commit, merge ou deploy.

A revisão está pronta para avaliação visual. A [matriz de aceite](PORTFOLIO_RC4_VALIDATION_REPORT.md) registra 16 PASS e dois PARTIAL. A primeira animação apresentou atrasos na máquina de teste e a dobra usa geometria plana. A homologação em hardware móvel permanece pendente.

## Revisão rápida

1. Abra a [capa local](http://localhost:3102/portfolio#cover). Compare a [versão anterior](docs/portfolio-rc4/before-cover.jpg) à [atual](docs/portfolio-rc4/cover.jpg). Avance pela borda e arraste lentamente de volta. Confira [virada](docs/portfolio-rc4/flip.gif), [arraste](docs/portfolio-rc4/curl.gif), [cancelamento](docs/portfolio-rc4/cancel.gif) e [deslizamento](docs/portfolio-rc4/slide.gif).
2. Abra o [sumário](http://localhost:3102/portfolio#index). Selecione Matriz e clique no contador para ir à página 21. Examine a [prancha técnica](docs/portfolio-rc4/technical.jpg) e o [zoom](docs/portfolio-rc4/zoom.jpg). A página 63 mostra o [panorama](docs/portfolio-rc4/panorama.jpg).
3. Abra a [página direita de Solaris](http://localhost:3102/portfolio?view=single#2025-ed-solaris~r). A página 086 corresponde à dupla 43. Troque idioma, retorne à revista e alterne com Leitura.
4. Compare [claro](docs/portfolio-rc4/light.jpg) e [escuro](docs/portfolio-rc4/dark.jpg). Em [imersão](docs/portfolio-rc4/immersive.jpg), deixe o ponteiro parado e volte a movê-lo. Veja a [navegação lateral](docs/portfolio-rc4/immersive-turn.gif). Escape retorna ao site.

## Reprodução no PowerShell

A partir de `C:\Site\main-site`, com as dependências instaladas e a porta 3102 livre, execute no primeiro terminal os comandos a seguir.

```powershell
$env:PORTFOLIO_QA_DIR = '.next-rc4-qa'
npm run audit:assets
npm test
npm run lint
.\node_modules\.bin\eslint.cmd lib scripts tests --max-warnings=0
npm run build
npm run generate:pdfs
npm start -- -p 3102 -H localhost
```

Com o servidor ativo, execute no segundo terminal na mesma pasta. A variável deve estar presente nos dois terminais para que os comandos legados gravem em diretório separado da RC3.

```powershell
$env:PORTFOLIO_QA_DIR = '.next-rc4-qa'
node scripts/run-rc4-magazine.mjs
npm run qa:e2e
npm run qa:pdfs
```

O ensaio da revista usa o Chrome local em `C:\Program Files\Google\Chrome\Application\chrome.exe` ou `CHROME_PATH` e aceita `PORTFOLIO_URL`. Recria `validation.json`, dez imagens e cinco GIFs em `../docs/portfolio-rc4`. A comparação anterior e `continuity.json` são registros do diagnóstico e do ensaio adicional de troca pelo menu. Os arquivos `regression.json` e `publication.json` são cópias de `.next-rc4-qa/evidence/rc3-e2e-results.json` e `rc3-pdf-inspection-report.json`. Os nomes internos preservam a compatibilidade da ferramenta anterior.

Para uma prova de partida fria, inicie um processo novo do Chromium e observe o primeiro giro antes de percorrer o restante da publicação. Priorize Safari móvel e Chrome Android em dispositivo intermediário, com toque real, rotação, luz e tema escuro. Compare leitura de cotas, velocidade do retorno e estabilidade dos controles. A versão anterior continua disponível em `main`.

## Documentação

[Baseline](PORTFOLIO_RC4_BASELINE.md) · [Arquitetura](PORTFOLIO_MAGAZINE_ARCHITECTURE.md) · [Virada](PORTFOLIO_PAGE_FLIP_ENGINE.md) · [Experiência](PORTFOLIO_MAGAZINE_UX_REPORT.md) · [Validação](PORTFOLIO_RC4_VALIDATION_REPORT.md) · [Inventário técnico](PORTFOLIO_RC4_TECHNICAL_REPORT.md)
