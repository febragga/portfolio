# Contrato de tema entre subdomínios

O portfólio em `www.fernandobragaportfolio.com.br` grava a preferência em um cookie legível por JavaScript. O subdomínio `geogenviewer.fernandobragaportfolio.com.br` pode ler o mesmo cookie. A integração usa apenas a preferência de aparência.

| Campo | Valor |
| --- | --- |
| Nome | `fb-theme` |
| Valores aceitos | `light`, `dark`, `system` |
| Atributos | `Domain=fernandobragaportfolio.com.br; Path=/; Max-Age=31536000; Secure; SameSite=Lax` |
| Fallback no portfólio | `localStorage['portfolio-theme']`, depois `system` |
| Fallback no GeoGenViewer | `localStorage['geogen-color-scheme']`, depois `localStorage['geogen:v09:settings'].theme` quando válido, depois `system` |

## Ordem de leitura

1. Em HTTPS e no domínio de produção, prefira o valor compartilhado quando válido. `system` é uma escolha explícita e tem precedência sobre um valor local antigo.
2. Use a preferência local válida quando o cookie estiver ausente, inválido ou inacessível.
3. Resolva `system` via `prefers-color-scheme`. Atualize a aparência quando a preferência do sistema mudar.

O portfólio aplica a escolha por um script no `head`, antes da hidratação. O CSS usa `color-scheme` e `light-dark()`. Isso permite servir HTML estático e cacheável, inclusive com o JavaScript de hidratação atrasado. Se o navegador não executar scripts, o CSS acompanha a preferência do sistema.

A URL pública do GeoGenViewer usa o domínio compartilhado. Em localhost e em previews Vercel, o portfólio usa a preferência local. Ao trocar o tema em outro subdomínio, a próxima navegação ou a retomada da aba lê a escolha compartilhada.

## Alteração complementar no GeoGenViewer

No commit usado como referência, o GeoGenViewer lê sua preferência local e aplica o resultado na meta tag `color-scheme`. O lado do portfólio está implementado. A leitura do cookie pelo GeoGenViewer é a etapa complementar.

1. Em `geogenviewer/app/layout.tsx`, verificar o cookie antes de consultar o storage no script de inicialização. Traduzir `system` em `light dark` na meta tag. Manter apenas as três opções da lista permitida.
2. Em `src/features/viewer/state/settings-store.ts`, usar a mesma precedência ao hidratar e persistir o cookie ao alterar a preferência **explicitamente**. Mudanças de zoom, unidades, visualização e outras preferências do viewer não devem regravar o cookie com uma preferência de tema antiga.
3. Em retorno à página (`pageshow` ou foco), reler o cookie sem disparar uma gravação. Manter a sincronização de abas da própria origem pelo evento `storage`.
4. Validar nos dois sentidos, com as três preferências, reload, armazenamento indisponível e fallback em previews. Confirmar a aparência antes da hidratação com scripts de aplicação bloqueados em teste.

O cookie contém somente o valor de aparência e deve ser tratado como entrada não confiável. Dados de projeto, arquivos importados e demais configurações ficam fora desse contrato.
