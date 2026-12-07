import { DEFAULT_LOCALE, getDictionary, localizeBuiltIn } from './i18n/index.js'

export const builtIns = [
  {
    id: 1,
    index: '001',
    slug: 'akg',
    name: 'AKG',
    fullName: 'Architecture, Knowledge & Geometry',
    year: 2026,
    platform: 'Web · Multiplataforma',
    category: 'Arquitetura, BIM e geometria computacional',
    status: 'Em produção',
    architecture: 'Processamento local no navegador',
    technologies: ['TypeScript', 'React', 'Next.js', 'Three.js', 'WebGL'],
    formats: ['GLB / glTF', 'Rhino 3DM', 'OpenBIM IFC', 'SketchUp SKP', '.akg'],
    url: 'https://akg.fernandobragaportfolio.com.br/',
    documentationUrl: 'https://akg.fernandobragaportfolio.com.br/#documentacao',
    tagline: 'The generalist toolkit for architecture.',
    motto: 'One project. Every format. Any device.',
    conceptHeading:
      'Visualização espacial, semântica BIM e geometria computacional no navegador.',
    description:
      'O AKG (Architecture, Knowledge & Geometry) é o toolkit generalista para arquitetura no navegador. A plataforma integra visualização espacial, semântica BIM/IFC e geometria computacional em um único ambiente local-first, reunindo modelos CAD, BIM e malhas 3D — da medição de precisão com snapping espacial à fabricação digital e documentação técnica.',
    context:
      'Originado a partir da pesquisa acadêmica na FAU-USP sobre a maquete desmontável da Casa Gerassi (especialidade GeoGen), o sistema evoluiu para uma plataforma interoperável multi-formato e multi-dispositivo, organizada em três dimensões: Architecture (AKG Viewer), Knowledge (AKG BIM) e Geometry (GeoGen).',
    technicalNote:
      'Desenvolvido com processamento integralmente local no navegador, o sistema interpreta modelos GLB/glTF (com ou sem manifesto CAD), Rhino 3DM, OpenBIM IFC (IFC2x3 e IFC4), SketchUp SKP e pacotes portáteis .akg, preservando a privacidade dos arquivos e mantendo a precisão métrica em milímetros em qualquer dispositivo.',
    spotlight: {
      eyebrowLabel: 'Fabricação digital',
      sectionLabel: 'Fabricação',
      title: 'Knolling & Catálogo de componentes',
      showcaseText:
        'Da organização planar automatizada à catalogação de peças com miniaturas axonométricas e fichas técnicas, o fluxo aproxima o modelo digital da bancada de corte, impressão e montagem.',
      detailText:
        'Organização planar e documentação sistemática para conferência de peças, preparação de corte e montagem de maquetes desmontáveis.',
    },
    triad: [
      {
        index: '01',
        title: 'Architecture',
        module: 'AKG Viewer',
        summary:
          'Contexto espacial, vistas coordenadas, cortes e comunicação técnica em uma única interface contínua.',
      },
      {
        index: '02',
        title: 'Knowledge',
        module: 'AKG BIM',
        summary:
          'Semântica IFC, propriedades nativas, relações espaciais, proveniência explícita e quantitativos rastreáveis.',
      },
      {
        index: '03',
        title: 'Geometry',
        module: 'GeoGen',
        summary:
          'Seleção CAD Janela e Cruzamento, snapping espacial, medições de precisão e fluxos de fabricação digital.',
      },
    ],
    logo: {
      shape: 'triadic',
      viewBox: '0 0 64 64',
      label: 'AKG — Architecture, Knowledge & Geometry',
      polygons: [
        { points: '30.2,10.1 6,52 20.2,52 30.2,34.7', fill: 'var(--color-ink, #242627)' },
        { points: '33.8,10.1 33.8,34.7 43.8,52 58,52', fill: 'var(--color-ink, #242627)' },
        { points: '32,39.2 24.6,52 39.4,52', fill: 'var(--color-accent, #24668B)' },
      ],
    },
    heroImage: {
      src: '/img/built-ins/akg/01-home-editorial.png',
      alt: 'Página inicial do AKG (Architecture, Knowledge & Geometry) com vista explodida axonométrica do pavilhão desmontável',
      caption: 'Página inicial do AKG · Pavilhão desmontável em vista explodida',
    },
    spotlightIds: ['knolling', 'catalogo'],
    gallery: [
      {
        id: 'knolling',
        index: '01',
        type: 'image',
        featured: true,
        module: 'GeoGen · Fabricação digital',
        title: 'Knolling',
        summary:
          'Disposição planar automática nos planos XY, XZ e YZ em cinco modos de organização, com callouts técnicos, travamento de posições e retorno direto à pose montada.',
        src: '/img/built-ins/akg/02-knolling.png',
        thumbnail: '/img/built-ins/akg/02-knolling.png',
      },
      {
        id: 'catalogo',
        index: '02',
        type: 'image',
        featured: true,
        module: 'GeoGen · Inventário construtivo',
        title: 'Catálogo de componentes',
        summary:
          'Lista sincronizada de peças com miniaturas axonométricas em cache, identificação de tipos, filtros por revisão e fichas técnicas para impressão em formatos A4 e A3.',
        src: '/img/built-ins/akg/03-catalogo.png',
        thumbnail: '/img/built-ins/akg/03-catalogo.png',
      },
      {
        id: 'vista-explodida',
        index: '03',
        type: 'image',
        module: 'GeoGen · Leitura tectônica',
        title: 'Vista explodida',
        summary:
          'Explosão paramétrica nos modos radial, axial, direcional e hierárquico, com controle de granularidade, linhas de referência em lote e recálculo de envolvente.',
        src: '/img/built-ins/akg/04-vista-explodida.png',
        thumbnail: '/img/built-ins/akg/04-vista-explodida.png',
      },
      {
        id: 'sequencia-montagem',
        index: '04',
        type: 'image',
        module: 'GeoGen · Tempo construtivo',
        title: 'Sequência de montagem',
        summary:
          'Linha do tempo interativa para leitura e edição de etapas construtivas, destacando componentes já instalados e exibindo peças futuras em transparência.',
        src: '/img/built-ins/akg/05-sequencia-montagem.png',
        thumbnail: '/img/built-ins/akg/05-sequencia-montagem.png',
      },
      {
        id: 'cortes-medicoes',
        index: '05',
        type: 'image',
        module: 'AKG Viewer · Rigor geométrico',
        title: 'Cortes e medições',
        summary:
          'Planos de corte simultâneos nos eixos X, Y e Z com preenchimento de seção e barra de precisão OSNAP para medições ancoradas em extremos, pontos médios, vértices, arestas e faces.',
        src: '/img/built-ins/akg/06-cortes-medicoes.png',
        thumbnail: '/img/built-ins/akg/06-cortes-medicoes.png',
      },
      {
        id: 'comparacao-revisoes',
        index: '06',
        type: 'image',
        module: 'AKG BIM · Controle de revisões',
        title: 'Comparação de revisões',
        summary:
          'Análise lado a lado ou sobreposta entre protótipos em pose de repouso, com alinhamento, correspondência manual e classificação automática de alterações.',
        src: '/img/built-ins/akg/07-comparacao-revisoes.png',
        thumbnail: '/img/built-ins/akg/07-comparacao-revisoes.png',
      },
      {
        id: 'quantitativos',
        index: '07',
        type: 'image',
        module: 'AKG BIM · Métricas rastreáveis',
        title: 'Quantitativos',
        summary:
          'Extração de ocorrências, tipos autorados, geometrias únicas, cobertura de volume e subtotais por revisão com exportação local em CSV, JSON e PNG.',
        src: '/img/built-ins/akg/08-quantitativos.png',
        thumbnail: '/img/built-ins/akg/08-quantitativos.png',
      },
      {
        id: 'documentacao-tecnica',
        index: '08',
        type: 'image',
        module: 'Documentação · Prancha de peça',
        title: 'Documentação técnica',
        summary:
          'Geração automática de fichas individuais com vistas axonométrica, frontal, superior e esquerda, dimensões autoradas, grandezas e dados de fabricação.',
        src: '/img/built-ins/akg/09-documentacao-tecnica.png',
        thumbnail: '/img/built-ins/akg/09-documentacao-tecnica.png',
      },
    ],
  },
  {
    id: 2,
    index: '002',
    slug: 'aks',
    name: 'AKS',
    fullName: 'Architecture, Knowledge & Structures',
    year: 2026,
    platform: 'Web · Multiplataforma',
    category: 'Engenharia estrutural, OpenBIM IFC e preparação analítica',
    status: 'Versão inicial · v0.1.0',
    architecture: 'Processamento local via Web Worker + web-ifc WASM',
    technologies: ['TypeScript', 'React', 'Next.js', 'Three.js', 'web-ifc (WASM)'],
    formats: ['OpenBIM IFC2x3', 'IFC4', 'IFC4.3 (experimental)'],
    url: 'https://aks.fernandobragaportfolio.com.br/',
    documentationUrl: 'https://aks.fernandobragaportfolio.com.br/#arquitetura',
    tagline: 'Inspeção estrutural e preparação analítica para OpenBIM IFC.',
    motto: 'Physical precision. Analytical clarity.',
    conceptHeading:
      'Inspeção estrutural local-first e inventário analítico para OpenBIM IFC.',
    description:
      'O AKS (Architecture, Knowledge & Structures) é uma aplicação web local-first dedicada à inspeção estrutural e preparação analítica de modelos OpenBIM IFC. Em sua versão inicial (v0.1.0 Foundation), interpreta arquivos IFC2x3, IFC4 e IFC4.3 (experimental) diretamente no navegador — preservando propriedades, perfis, materiais, relações e inventário analítico, sem envio a servidores externos e sem fabricar resultados estruturais.',
    context:
      'Desenvolvido como complemento do ecossistema AK ao lado do AKG — cuja identidade visual nasce do espaço negativo complementar da Seção Triádica formando um quadrado exato 1:1 —, o AKS organiza a engenharia estrutural em três representações fundamentais: Modelo Físico (ativo na v0.1.0), Modelo Analítico (inventário na v0.1.0, derivação topológica na v0.2) e Modelo de Resultados (contrato reservado para o solver na v0.3+).',
    technicalNote:
      'Executado integralmente no navegador por meio de Web Worker e web-ifc WebAssembly, o workspace fundamenta toda leitura apenas em evidências declaradas no arquivo IFC: atributos LoadBearing, materiais, seções IfcProfileDef, quantitativos, proveniência explícita e entidades IfcStructural*, além de diagnósticos de unidades SI, integridade de GlobalIds e núcleo BVH/proximidade preservado para validação topológica futura — sem execução de solver nem inferência artificial na v0.1.0.',
    triad: [
      {
        index: '01',
        title: 'Modelo Físico',
        module: 'Ativo na v0.1.0',
        summary:
          'Visualização 3D fiel de pilares, vigas, lajes, paredes, fundações e elementos IFC com cortes, medições de precisão OSNAP, cubo de orientação e consultas semânticas.',
      },
      {
        index: '02',
        title: 'Modelo Analítico',
        module: 'Inventário na v0.1.0',
        summary:
          'Inventaria entidades IfcStructural*, conexões, apoios, ações e casos de carga declarados no arquivo, diferenciando modelos físicos puros de dados analíticos parciais. Derivação topológica prevista na v0.2.',
      },
      {
        index: '03',
        title: 'Modelo de Resultados',
        module: 'Roadmap v0.3+',
        summary:
          'Arquitetura reservada para reações, deslocamentos, deformadas e diagramas de esforços (N, V, M, T). Nenhum solver é executado e nenhum resultado fictício é exibido na v0.1.0.',
      },
    ],
    logo: {
      shape: 'triadic-complement',
      viewBox: '0 0 64 64',
      label: 'AKS — Architecture, Knowledge & Structures',
      rects: [
        { x: 6, y: 9.6, width: 52, height: 6.5, fill: 'var(--aks-accent, #9E3B3E)' },
      ],
      polygons: [
        { points: '6,19.7 26.04,19.7 6,54.4', fill: 'var(--color-ink, #242627)' },
        { points: '37.96,19.7 58,19.7 58,54.4', fill: 'var(--color-ink, #242627)' },
      ],
    },
    heroImage: {
      src: '/img/built-ins/aks/01-home-editorial.png',
      alt: 'Página inicial do AKS (Architecture, Knowledge & Structures v0.1.0) com diagrama do complemento estrutural triádico e as três representações fundamentais',
      caption: 'Página inicial do AKS v0.1.0 · Ecossistema AK e três representações fundamentais',
    },
    spotlight: {
      eyebrowLabel: 'Fundação estrutural',
      sectionLabel: 'Estrutural',
      title: 'Informações Estruturais & Inventário Analítico',
      showcaseText:
        'Nesta versão inicial (v0.1.0), o AKS separa com rigor os dados físicos estruturais declarados no IFC das entidades analíticas IfcStructural*, preparando o modelo para validação topológica e cálculo futuro sem fabricar resultados.',
      detailText:
        'Auditoria de propriedades estruturais declaradas e inventário transparente de entidades IfcStructural* como base rigorosa para o pipeline estrutural.',
    },
    spotlightIds: ['informacoes-estruturais', 'inventario-analitico'],
    gallery: [
      {
        id: 'modelo-fisico',
        index: '01',
        type: 'image',
        module: 'Modelo Físico · Workspace 3D',
        title: 'Modelo Físico',
        summary:
          'Inspeção espacial do pórtico estrutural IFC4 com árvore hierárquica por pavimentos, classes e componentes, barra de precisão OSNAP, cubo de orientação, planos de corte e inspetor contextual.',
        src: '/img/built-ins/aks/02-modelo-fisico.png',
        thumbnail: '/img/built-ins/aks/02-modelo-fisico.png',
      },
      {
        id: 'informacoes-estruturais',
        index: '02',
        type: 'image',
        featured: true,
        module: 'Conhecimento Estrutural · Evidência IFC',
        title: 'Informações Estruturais',
        summary:
          'Explorador estrutural baseado apenas em dados declarados no arquivo — LoadBearing, materiais, perfis IfcProfileDef (como IPE-300), quantitativos e proveniência de Property Sets com exportação em CSV e JSON.',
        src: '/img/built-ins/aks/03-informacoes-estruturais.png',
        thumbnail: '/img/built-ins/aks/03-informacoes-estruturais.png',
      },
      {
        id: 'inventario-analitico',
        index: '03',
        type: 'image',
        featured: true,
        module: 'Dados Analíticos · Schema IfcStructural*',
        title: 'Inventário Analítico',
        summary:
          'Mapeamento completo das entidades IfcStructuralAnalysisModel, membros, conexões, apoios, ações, carregamentos e casos de carga declarados no STEP, com exportação JSON e aviso explícito de não validação de solver.',
        src: '/img/built-ins/aks/04-inventario-analitico.png',
        thumbnail: '/img/built-ins/aks/04-inventario-analitico.png',
      },
      {
        id: 'diagnostico-geometrico',
        index: '04',
        type: 'image',
        module: 'Modelo Físico · Integridade',
        title: 'Diagnóstico Geométrico',
        summary:
          'Auditoria de schema IFC, unidade linear SI, contagem de linhas STEP, produtos renderizados, falhas de malha, envoltória métrica e GlobalIds duplicados ou inválidos, preservando o núcleo BVH para a v0.2.',
        src: '/img/built-ins/aks/05-diagnostico-geometrico.png',
        thumbnail: '/img/built-ins/aks/05-diagnostico-geometrico.png',
      },
      {
        id: 'conhecimento-ifc',
        index: '05',
        type: 'image',
        module: 'Conhecimento IFC · Consultas',
        title: 'Conhecimento IFC',
        summary:
          'Consultas semânticas compostas com grupos de condições, tabela BIM interativa e colorização temática por classe IFC, pavimento, tipo ou material diretamente sobre o modelo estrutural.',
        src: '/img/built-ins/aks/06-conhecimento-ifc.png',
        thumbnail: '/img/built-ins/aks/06-conhecimento-ifc.png',
      },
    ],
  },
]

export function getLocalizedBuiltIns(locale = DEFAULT_LOCALE) {
  return builtIns.map((tool) => localizeBuiltIn(tool, locale))
}

export function getBuiltInBySlug(slug, locale = DEFAULT_LOCALE) {
  const found = builtIns.find((item) => item.slug === slug)
  return found ? localizeBuiltIn(found, locale) : null
}

export function getBuiltInMetadataItems(tool, locale = DEFAULT_LOCALE) {
  const labels = getDictionary(locale).builtIns.metadataLabels
  return [
    [labels.index, tool.index],
    ...(tool.fullName ? [[labels.fullName, tool.fullName]] : []),
    [labels.year, String(tool.year)],
    [labels.platform, tool.platform],
    [labels.category, tool.category],
    [labels.technologies, tool.technologies.join(' · ')],
    [labels.formats, tool.formats.join(' · ')],
    [labels.architecture, tool.architecture],
    [labels.status, tool.status],
  ]
}

export function getBuiltInSearchString(tool) {
  return [
    tool.index,
    tool.name,
    tool.fullName,
    tool.tagline,
    tool.motto,
    tool.year,
    tool.platform,
    tool.category,
    tool.architecture,
    tool.status,
    tool.description,
    tool.context,
    ...(tool.triad || []).map((item) => `${item.title} ${item.module} ${item.summary}`),
    ...tool.technologies,
    ...tool.formats,
    ...tool.gallery.map((item) => `${item.title} ${item.module}`),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}
