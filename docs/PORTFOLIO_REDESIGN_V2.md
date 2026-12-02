# Redesign editorial do portfólio

- **Conceito** · Architecture, Computation & Representation — One Visual Ecosystem
- **Base do portfólio** · `main` em `7f2ef0e`
- **Branch de trabalho** · `feat/portfolio-visual-identity-v2`

## Diagnóstico

As 18 páginas de conteúdo publicadas responderam durante a auditoria, incluindo os 12 projetos. O portfólio já tinha uma capa assimétrica com assinatura, uma seleção de proporções variadas, uma galeria de projetos com fichas e um arquivo navegável por teclado. A paleta grafite e a dupla Geist/Geist Mono já se aproximavam da nova linguagem do GeoGenViewer.

A navegação agrupava links em caixas e reservava pouco espaço ao nome no mobile. A home dependia de uma sequência de entradas e de um canvas decorativo contínuo. Coordenadas fixas se repetiam nas fichas de projetos com locais diferentes. As ligações dos Built-ins apontavam para o endereço Vercel, e as imagens de apresentação ainda mostravam o lançador anterior. O contraste, o foco e a ordem das ações ganharam uma revisão específica com o tema Architectural Paper.

O GeoGenViewer publicado apresentava a home editorial com o pavilhão desmontável e o mesmo azul técnico nas ações. A cópia local da sua `main` foi conferida com o GitHub em `22616c8`, já após o redesign v0.9.14. O anexo desta sprint continha o briefing em texto. As referências visuais disponíveis foram os sites publicados, o acervo e as capturas obtidas durante a auditoria. [Portfólio](https://www.fernandobragaportfolio.com.br/) · [GeoGenViewer](https://geogenviewer.fernandobragaportfolio.com.br/)

## Exploração visual

| Direção | Composição | Decisão |
| --- | --- | --- |
| [A · Architectural Archive](screenshots/direcao-a-archive.jpg) | Assinatura e título em coluna lateral, capa de projeto dominante e metadados abaixo da imagem. | Base da home e da navegação. Preserva a relação entre autoria e obra. |
| [B · Architectural Monograph](screenshots/direcao-b-monograph.jpg) | Título em faixa ampla, render panorâmico e legenda alinhada pela margem da imagem. | Aplicada à abertura dos projetos. A altura reservada à imagem ganha sentido nos dossiês, que têm material para leitura em sequência. |
| [C · Digital Atelier](screenshots/direcao-c-atelier.jpg) | Díptico com um projeto arquitetônico e uma captura de ferramenta com pesos equivalentes. | Aplicada à seção Built-ins. Na home, a ferramenta aparece abaixo da seleção de projetos, onde ganha contexto sem disputar a capa. |

## Implementação

| Área | Mudança |
| --- | --- |
| Identidade | Temas Claro, Escuro e Sistema. Superfícies, tinta, foco, estados, menus e assinatura usam tokens compartilhados com a linguagem do GeoGenViewer. |
| Home | Capa fixa com render do Estúdio A, metadados abaixo da imagem e assinatura original. Proporções editoriais diferentes para arquitetura, objetos e paisagem. Imagem técnica real na seção Built-ins. |
| Arquivo | Busca, classificação, ordenação, filtro por metadados e contagem preservados. Galeria e índice compacto têm rótulos em português e o filtro mobile inclui nome e descrição acessíveis. |
| Projetos | Ficha com dados reais e abertura adaptada ao tipo de material. Navegação anterior/próximo com imagem, legenda e retorno ao arquivo. Pranchas sem corte no visualizador, zoom com teclado, botões e gestos, e foco restaurado ao fechar. |
| Built-ins | Home editorial atual do GeoGenViewer, marca triangular, destaque dos estudos e dossiê com link para os módulos, documentação e aplicação. Capturas existentes ilustram montagem, knolling, inspeção, análise e documentação. |
| Sobre e Contato | Títulos com escala ajustada, nomes de seções e intervalos editoriais mais claros. Biografia, formação, documentos e canais existentes preservados. |
| Navegação | Barra mais leve, página atual com sublinhado, menu de tema com rádio e links de navegação visíveis em smartphones. O índice por Ctrl+K ou Cmd+K reúne projetos, páginas, ações e tema. |

URLs internas, slugs, sitemap, robots, canonical, Open Graph e dados estruturados continuam na arquitetura existente. Os links externos do GeoGenViewer usam o subdomínio público.

## Ferramentas

- O código publicado do GeoGenViewer e o modelo de primitivos, papéis e componentes do tweakcn orientaram a tabela de tokens. Cue serviu como referência de composição, hierarquia e economia de movimento. [tweakcn](https://tweakcn.com/) · [Cue](https://www.cuedesign.space/)
- Better Interface guiou a rodada de revisão de layout, contraste, rótulos, estados e foco. A consulta ao UI/UX Pro Max foi feita pelo material da skill, pois os lançadores Python disponíveis não executaram o CLI.
- Superdesign CLI 0.14.0 foi identificado no ambiente. Os três estudos foram montados e renderizados localmente em Chrome com o acervo do projeto.
- Base UI e cmdk sustentam os controles acessíveis. Framer Motion continua nas galerias. A iconografia do seletor segue o traço do GeoGenViewer, que usa Lucide. shadcn/ui e Radix foram avaliados como alternativas aos primitivos instalados. Magic UI e Aceternity foram avaliados como referência de efeitos. A sprint conserva o conjunto de dependências. [Lucide](https://lucide.dev/) · [shadcn/ui](https://ui.shadcn.com/) · [Radix](https://www.radix-ui.com/primitives) · [Magic UI](https://magicui.design/) · [Aceternity UI](https://ui.aceternity.com/)

## Capturas comparativas

| Vista | Produção anterior | Tema claro | Tema escuro |
| --- | --- | --- | --- |
| Home | [Antes](screenshots/antes-home.jpg) | [Depois](screenshots/depois-home-claro.jpg) | [Depois](screenshots/depois-home-escuro.jpg) |
| Arquivo | [Antes](screenshots/antes-arquivo.jpg) | [Depois](screenshots/depois-arquivo-claro.jpg) | [Depois](screenshots/depois-arquivo-escuro.jpg) |
| Casa do Lago | [Antes](screenshots/antes-projeto.jpg) | [Depois](screenshots/depois-projeto-claro.jpg) | [Depois](screenshots/depois-projeto-escuro.jpg) |
| Sobre | [Antes](screenshots/antes-sobre.jpg) | [Depois](screenshots/depois-sobre-claro.jpg) | [Depois](screenshots/depois-sobre-escuro.jpg) |
| Contato | [Antes](screenshots/antes-contato.jpg) | [Depois](screenshots/depois-contato-claro.jpg) | [Depois](screenshots/depois-contato-escuro.jpg) |
| Built-ins | [Antes](screenshots/antes-built-ins.jpg) | [Depois](screenshots/depois-built-ins-claro.jpg) | [Depois](screenshots/depois-built-ins-escuro.jpg) |
| Dossiê GeoGenViewer | [Antes](screenshots/antes-geogenviewer-editorial.jpg) | [Depois](screenshots/depois-geogenviewer-editorial-claro.jpg) | [Depois](screenshots/depois-geogenviewer-editorial-escuro.jpg) |
| Home em 390 px | [Antes](screenshots/antes-mobile.jpg) | [Depois](screenshots/depois-mobile-light.jpg) | [Depois](screenshots/depois-mobile-dark.jpg) |
| Índice rápido | [Antes](screenshots/antes-indice.jpg) | | [Depois](screenshots/depois-indice.jpg) |
| Lightbox | [Antes](screenshots/antes-lightbox.jpg) | | [Depois](screenshots/depois-lightbox.jpg) |

[Índice compacto](screenshots/depois-arquivo-indice.jpg) · [Seletor de tema](screenshots/depois-seletor-tema.jpg) · [Filtros no mobile](screenshots/depois-filtros-mobile.jpg)

[Referência do GeoGenViewer publicado](screenshots/referencia-geogenviewer.jpg) · [Design system](DESIGN_SYSTEM.md) · [Contrato de tema](SHARED_THEME_CONTRACT.md)

## Validação

1. **Composição.** Revisão dos três estudos em Chrome, seguida da inspeção da primeira versão clara e escura. A altura inicial da home mobile foi reduzida e a ficha do GeoGenViewer foi movida para depois da imagem de apresentação.
2. **Identidade.** Comparação de superfícies e tipos com o GeoGenViewer v0.9.14. Testes de preferência por menu e pelo índice, persistência após reload, propagação por evento `storage` e atualização ao mudar o tema do sistema.
3. **Polimento.** Revisão com Better Interface e axe-core. Foram corrigidos o contraste de rótulos auxiliares, os nomes acessíveis de controles, a ordem de resultados da busca de tema e a restauração de foco nas galerias. A navegação por teclado foi conferida no Chrome.

| Verificação | Resultado |
| --- | --- |
| Rotas e layout | 252 verificações em Chrome. 18 rotas, dois temas e 2560×1440, 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024 e 390×844. Sem títulos recortados, controles do cabeçalho fora da viewport ou rolagem horizontal da página. As faixas de miniaturas têm rolagem própria. |
| Acessibilidade automatizada | 18 estados com axe-core em sete páginas, índice rápido e lightbox nos dois temas. Zero violações retornadas pelas regras WCAG A/AA configuradas. |
| Interações | Busca e limpeza no arquivo, índice compacto, filtros touch a 390 px, Ctrl+K e Cmd+K, Escape, foco restaurado, zoom por teclado e gesto de pinça, redefinição da prancha e entrada na galeria do GeoGenViewer. |
| Tema e integração | Persistência após reload, abas da mesma origem e mudança de preferência do sistema verificados. Cookie `Secure` e `SameSite=Lax` disponível nos dois subdomínios em sessão isolada. O portfólio aplicou o valor com os scripts de hidratação bloqueados. |
| SEO | As mesmas 18 rotas de conteúdo no sitemap. O manifesto coincide com o publicado. As imagens Open Graph da home, de Casa do Lago e do dossiê do GeoGenViewer retornaram HTTP 200. O robots de produção recebe diretivas adicionais do Cloudflare. |
| Lint | `npm run lint` passou com zero avisos. |
| Typecheck | `tsc --noEmit -p jsconfig.json` e `tsc --noEmit --allowJs --checkJs --target es2022 --skipLibCheck lib/theme.js` passaram. O portfólio usa JavaScript e o segundo comando verifica explicitamente o módulo de tema. |
| Build | `npm run build` passou e gerou 28 páginas e artefatos estáticos. |

## Performance

Medições da home em Chrome, com três navegações por viewport. A referência veio do domínio publicado. A versão de trabalho foi servida pelo build local do Next.js. Os bytes são medianas observadas e o CLS é de laboratório.

| Medida | Produção anterior | Build local |
| --- | --- | --- |
| Render transferido, 1440 px | 73,0 KiB | 32,9 KiB |
| Render transferido, 390 px | 29,8 KiB | 9,6 KiB |
| JavaScript decodificado na carga da home | 962 KiB | 992 KiB |
| CLS, 1440 px / 390 px | 0 / 0 | 0,010 / 0 |
| Canvas decorativo em execução | 1 | 0 |

O render priorizado usa `sizes` de acordo com a coluna e a viewport. O material abaixo da dobra e as miniaturas usam lazy loading. O aumento de JavaScript acompanha os novos controles de tema. Para LCP, a mediana foi de 464 ms em desktop e 364 ms no mobile publicado, com duas amostras válidas em desktop. No build local, as medianas foram 76 ms e 72 ms. A diferença de rede e cache impede atribuir esses tempos ao redesign. INP e Core Web Vitals de campo ficam para a versão publicada.

## Limites e versionamento

A experiência foi verificada em Chrome. Testes com leitores de tela físicos e a avaliação de Core Web Vitals de campo ficam em aberto. A sessão de teste do cookie verifica a disponibilidade da preferência no subdomínio. Para que o GeoGenViewer publicado aplique a escolha, seu código precisa adotar o [contrato de tema](SHARED_THEME_CONTRACT.md).

- `ac266d5` · Temas, tokens compartilhados e controles de aparência.
- `ba93c29` · Composição editorial, páginas, Built-ins e galerias acessíveis.
- `6567889` · Legibilidade do hover nos controles da galeria e refinamento de toque no arquivo.
- O commit de documentação na mesma branch inclui referências, comparações e resultados.
