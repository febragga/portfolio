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
    description:
      'O AKG (Architecture, Knowledge & Geometry) é o toolkit generalista para arquitetura no navegador. A plataforma integra visualização espacial, semântica BIM/IFC e geometria computacional em um único ambiente local-first, reunindo modelos CAD, BIM e malhas 3D — da medição de precisão com snapping espacial à fabricação digital e documentação técnica.',
    context:
      'Originado a partir da pesquisa acadêmica na FAU-USP sobre a maquete desmontável da Casa Gerassi (especialidade GeoGen), o sistema evoluiu para uma plataforma interoperável multi-formato e multi-dispositivo, organizada em três dimensões: Architecture (AKG Viewer), Knowledge (AKG BIM) e Geometry (GeoGen).',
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
