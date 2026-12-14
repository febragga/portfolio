# PORTFOLIO — Export & Print Guide (V1.0-RC3)

Este guia descreve como configurar, pré-visualizar, imprimir e gerar edições em PDF diretamente a partir da seção `/portfolio`, utilizando a mesma fonte única de dados da revista digital — **sem alterar a curadoria da publicação pública**.

---

## 1. Como Abrir o Export Portfolio Studio

Na barra editorial superior de `/portfolio`, clique em **Exportar** (`Export` / `Exporter`).

As configurações de exportação são salvas apenas localmente no navegador (`localStorage` sob `fb-portfolio-export-prefs`) e o idioma padrão da edição sincroniza automaticamente com a rota ativa (`/pt`, `/en`, `/fr`).

---

## 2. Presets por Finalidade

Os 6 presets configuram automaticamente escopo, formato, extensão e qualidade sem duplicar dados:

| Preset | Finalidade | Extensão | Formato Padrão | Qualidade |
| :--- | :--- | :--- | :--- | :--- |
| **Full Portfolio** | Obra completa pública em ordem cronológica | `standard` | A4 Landscape (`297 × 210 mm`) | Standard (200 PPI) |
| **Selected Works** | Seleção personalizada de projetos específicos | `standard` | A4 Landscape (`297 × 210 mm`) | Standard (200 PPI) |
| **Internship Application** | Candidaturas a escritórios; edição direta e leve | `compact` | A4 Landscape (`297 × 210 mm`) | Digital (150 PPI) |
| **Academic Portfolio** | Ênfase em projetos acadêmicos, extensão e pesquisa | `extended` | A4 Portrait (`210 × 297 mm`) | Standard (200 PPI) |
| **Technical Portfolio** | Ênfase em plantas, cortes, estruturas e desenhos técnicos | `extended` | A3 Landscape (`420 × 297 mm`) | High (300 PPI) |
| **Print Edition** | Edição completa otimizada para impressão física | `extended` | A4 Portrait (`210 × 297 mm`) | High (300 PPI) |

---

## 3. Opções de Configuração

- **Conteúdo:** Todos os projetos · Projetos selecionados (checkboxes individuais) · Capítulos anuais (`2026`, `2025`, `2024`, `Acervo`).
- **Extensão:** `Compact` · `Standard` · `Extended`.
- **Formato Físico:**
  - `A4 Portrait` (`210 × 297 mm`)
  - `A4 Landscape` (`297 × 210 mm`)
  - `A3 Portrait` (`297 × 420 mm`)
  - `A3 Landscape` (`420 × 297 mm`)
  - `Square 250 × 250 mm` (`250 × 250 mm`)
  - `Digital 16:9` (`338.67 × 190.5 mm`)
- **Idioma da Edição:** Português (`PT`) · English (`EN`) · Français (`FR`).
- **Tema de Impressão:**
  - **White Editorial:** fundo branco, tipografia preta, acento azul arquitetônico (ideal para impressão).
  - **Dark Editorial:** fundo escuro `#0C0D0E`, tipografia clara, fundo neutro restrito aos desenhos técnicos.
  - **Original Theme:** papel arquitetônico quente `#F6F5F1`.
- **Qualidade:** `Digital` (150 PPI) · `Standard` (200 PPI) · `High Quality` (300 PPI) · `Archive` (original).
- **Elementos Opcionais:** Capa · Sumário (recalculado automaticamente) · Ficha técnica · Legendas · Numeração de páginas · Colofão · Contato · Link para o website · QR Code para o portfólio online.

---

### Composição da RC3

- A capa automática escolhe material dos projetos selecionados. É possível selecionar uma capa tipográfica, fotográfica ou de desenho. A falta do tipo de mídia pedido produz uma capa tipográfica.
- Capítulos podem ocupar uma página ou aparecer na abertura do primeiro projeto. Os códigos dos projetos são opcionais. A extensão controla a seleção e a composição.
- O título do projeto abre a página correspondente. As referências PDF e de vídeo ficam na última página do projeto. O colofão reúne contato, website e QR quando habilitados.
- Para a candidatura em inglês, use **Internship Application**, **EN**, **A4 Landscape** e qualidade **Digital**. Confira as seis escolhas na lista. O botão de download usa a otimização por tamanho físico. O comando de impressão do navegador pode produzir arquivos maiores.

## 4. Prévia ao Vivo & Alertas de Resolução

A coluna direita do Export Studio exibe a **Prévia da Publicação**, renderizada pelo mesmo motor (`PublicationPageView`) da rota de impressão:
- Mostra quantidade real de páginas e projetos da edição configurada.
- Permite folhear página a página (`←` / `→`) antes de gerar o arquivo.
- Lista **avisos de resolução** reais caso alguma imagem fique abaixo do PPI alvo para o tamanho físico escolhido (ex.: `Edifício Solaris` 1024×572 em A3/A4 cheio), sem jamais fazer upscale artificial.

---

## 5. Dois Mecanismos de Publicação

### A. Baixar PDF (`Download PDF`)
Gera um arquivo `.pdf` binário real diretamente no navegador com:
- Dimensões físicas exatas em milímetros convertidas para pontos PDF.
- Texto pesquisável e selecionável + metadados (`Title`, `Author`, `Subject`, data).
- Imagens reais embutidas + QR Code + sumário com numeração recalculada.
- Nomenclatura automática por finalidade, ano e idioma (ex.: `Fernando_Braga_Selected_Works_2026_EN.pdf`).

### B. Imprimir / Salvar via Rota Dedicada (`/portfolio/print`)
Abre a rota dedicada `/[locale]/portfolio/print?...` sem menus do site, com:
- Regras `@page` configuradas para o tamanho físico escolhido.
- Carregamento integral (`loading="eager"` + verificação de fontes e `img.decode()`).
- Fontes tipográficas `Geist` e `Geist Mono` renderizadas nativamente pelo navegador.
- Botão **Imprimir** habilitado somente após `data-publication-ready="true"`.

---

## 6. Geração em Lote de PDFs de Referência (CLI)

Para regenerar localmente as sete edições e três capas em `docs/portfolio-rc3/`:

```powershell
Set-Location c:\Site\main-site
npm run generate:pdfs
```
