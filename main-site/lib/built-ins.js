export const builtIns = [
  {
    id: 1,
    index: '001',
    slug: 'geogenviewer',
    name: 'GeoGenViewer',
    year: 2026,
    platform: 'Web',
    category: 'Geometria computacional e fabricação digital',
    status: 'Em produção',
    architecture: 'Processamento local no navegador',
    technologies: ['TypeScript', 'React', 'Next.js', 'Three.js', 'WebGL'],
    formats: ['GLB 2.0', 'Manifesto JSON'],
    url: 'https://geogenviewer.fernandobragaportfolio.com.br/',
    documentationUrl: 'https://geogenviewer.fernandobragaportfolio.com.br/#documentacao',
    tagline: 'Da geometria à montagem.',
    description:
      'O GeoGenViewer é uma plataforma de visualização, inspeção e documentação de modelos arquitetônicos, desenvolvida a partir de investigações sobre geometria computacional e fabricação digital. A ferramenta permite explorar sistemas construtivos, comparar protótipos, organizar componentes e apresentar sequências de montagem diretamente no navegador.',
    context:
      'O projeto surgiu no contexto da pesquisa acadêmica sobre a maquete desmontável da Casa Gerassi, desenvolvida na FAU-USP. A aplicação, entretanto, foi concebida para utilização em diferentes projetos arquitetônicos.',
    logo: {
      shape: 'triangle',
      color: '#3B82F6',
      viewBox: '0 0 64 64',
      points: '32,9 57.4,53 6.6,53',
      label: 'GeoGenViewer',
    },
    heroImage: {
      src: '/img/built-ins/geogenviewer/10-home-editorial.jpg',
      alt: 'Home do GeoGenViewer com uma vista explodida axonométrica do pavilhão desmontável',
      caption: 'Página inicial do GeoGenViewer · Pavilhão desmontável em vista explodida',
    },
    spotlightIds: ['knolling', 'catalogo'],
    gallery: [
      {
        id: 'knolling',
        index: '01',
        type: 'image',
        featured: true,
        module: 'Documentação · Fabricação digital',
        title: 'Knolling',
        summary:
          'Disposição planar automática nos planos XY, XZ e YZ em cinco modos de organização, com callouts técnicos, travamento de posições e retorno direto à pose montada.',
        src: '/img/built-ins/geogenviewer/02-knolling.png',
        thumbnail: '/img/built-ins/geogenviewer/02-knolling.png',
      },
      {
        id: 'catalogo',
        index: '02',
        type: 'image',
        featured: true,
        module: 'Documentação · Inventário construtivo',
        title: 'Catálogo de componentes',
        summary:
          'Lista sincronizada de peças com miniaturas axonométricas em cache, identificação de tipos, filtros por revisão e fichas técnicas para impressão em formatos A4 e A3.',
        src: '/img/built-ins/geogenviewer/03-catalogo.png',
        thumbnail: '/img/built-ins/geogenviewer/03-catalogo.png',
      },
      {
        id: 'vista-explodida',
        index: '03',
        type: 'image',
        module: 'Visualização · Leitura tectônica',
        title: 'Vista explodida',
        summary:
          'Explosão paramétrica nos modos radial, axial, direcional e hierárquico, com controle de granularidade, linhas de referência em lote e recálculo de envolvente.',
        src: '/img/built-ins/geogenviewer/04-vista-explodida.png',
        thumbnail: '/img/built-ins/geogenviewer/04-vista-explodida.png',
      },
      {
        id: 'sequencia-montagem',
        index: '04',
        type: 'image',
        module: 'Visualização · Tempo construtivo',
        title: 'Sequência de montagem',
        summary:
          'Linha do tempo interativa para leitura e edição de etapas construtivas, destacando componentes já instalados e exibindo peças futuras em transparência.',
        src: '/img/built-ins/geogenviewer/05-sequencia-montagem.png',
        thumbnail: '/img/built-ins/geogenviewer/05-sequencia-montagem.png',
      },
      {
        id: 'cortes-medicoes',
        index: '05',
        type: 'image',
        module: 'Inspeção · Rigor geométrico',
        title: 'Cortes e medições',
        summary:
          'Planos de corte simultâneos nos eixos X, Y e Z com preenchimento de seção e medições ponto a ponto ancoradas por snapping em vértices, arestas e faces.',
        src: '/img/built-ins/geogenviewer/06-cortes-medicoes.png',
        thumbnail: '/img/built-ins/geogenviewer/06-cortes-medicoes.png',
      },
      {
        id: 'comparacao-revisoes',
        index: '06',
        type: 'image',
        module: 'Análise · Controle de protótipos',
        title: 'Comparação de revisões',
        summary:
          'Análise lado a lado ou sobreposta entre dois arquivos GLB em pose de repouso, com alinhamento, correspondência manual e classificação de alterações.',
        src: '/img/built-ins/geogenviewer/07-comparacao-revisoes.png',
        thumbnail: '/img/built-ins/geogenviewer/07-comparacao-revisoes.png',
      },
      {
        id: 'quantitativos',
        index: '07',
        type: 'image',
        module: 'Análise · Métricas de fabricação',
        title: 'Quantitativos',
        summary:
          'Extração de ocorrências, tipos autorados, geometrias únicas, cobertura de volume e subtotais por revisão com exportação local em CSV, JSON e PNG.',
        src: '/img/built-ins/geogenviewer/08-quantitativos.png',
        thumbnail: '/img/built-ins/geogenviewer/08-quantitativos.png',
      },
      {
        id: 'documentacao-tecnica',
        index: '08',
        type: 'image',
        module: 'Documentação · Prancha de peça',
        title: 'Documentação técnica',
        summary:
          'Geração automática de fichas individuais com vistas axonométrica, frontal, superior e esquerda, dimensões autoradas, grandezas e dados de fabricação.',
        src: '/img/built-ins/geogenviewer/09-documentacao-tecnica.png',
        thumbnail: '/img/built-ins/geogenviewer/09-documentacao-tecnica.png',
      },
    ],
  },
]

export function getBuiltInBySlug(slug) {
  return builtIns.find((item) => item.slug === slug) || null
}

export function getBuiltInMetadataItems(tool) {
  return [
    ['Índice', tool.index],
    ['Ano', String(tool.year)],
    ['Plataforma', tool.platform],
    ['Categoria', tool.category],
    ['Tecnologias', tool.technologies.join(' · ')],
    ['Formatos', tool.formats.join(' · ')],
    ['Arquitetura', tool.architecture],
    ['Status', tool.status],
  ]
}

export function getBuiltInSearchString(tool) {
  return [
    tool.index,
    tool.name,
    tool.year,
    tool.platform,
    tool.category,
    tool.architecture,
    tool.status,
    tool.description,
    tool.context,
    ...tool.technologies,
    ...tool.formats,
    ...tool.gallery.map((item) => `${item.title} ${item.module}`),
  ]
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}
