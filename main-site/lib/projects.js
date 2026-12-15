import {
  DEFAULT_LOCALE,
  getDictionary,
  getLocaleMeta,
  localizeProject,
  translateTaxonomyValue,
} from './i18n/index.js'

export const projects = [
  {
    id: 1,
    slug: 'estudio-a',
    title: 'Estúdio A',
    image: '/img/arquitetura/01_Estúdio_A/render_04.png',
    thumbnail: '/img/arquitetura/01_Estúdio_A/render_04.png',
    heroMedia: { width: 3840, height: 2160, fit: 'contain', kind: 'render', surface: 'auto' },
    category: 'comercial',
    projectType: 'projeto acadêmico',
    location: 'são paulo - sp',
    year: 2025,
    status: 'projeto',
    description: 'Projeto realizado para a disciplina de Construção III, mas com detalhamento interior individual, realizado para a conclusão do curso método cura.',
    content: 'O projeto dispõe de dois banheiros, uma área de lazer superior e um jardim interno, que complementam um espaço de trabalho amplo e bem iluminado. Desenvolvido no SketchUp com renderização no Enscape e pós-edição no Photoshop, o foco deste trabalho não foi a estética exterior, mas sim o rigor técnico exigido pela disciplina. Priorizamos o detalhamento de fundações e elementos estruturais, como muros de arrimo, buscando projetar a "casca" do estúdio de forma fidedigna à realidade construtiva. Houve também uma preocupação central com a insolação e o escoamento d\'água; para isso, realizamos o desenho de shafts com a inclinação correta e grelhas horizontais, unindo a necessidade de luz natural abundante para as atividades artísticas à eficiência do sistema de drenagem.',    // Array de mídia para a galeria
    gallery: [
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'axonometric',
        width: 6000,
        height: 3169,
        src: '/img/arquitetura/01_Estúdio_A/lines.png',
        title: 'Axométrica',
        thumbnail: '/img/arquitetura/01_Estúdio_A/lines.png'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'render',
        width: 3840,
        height: 2160,
        src: '/img/arquitetura/01_Estúdio_A/render_test.png',
        title: 'Exterior',
        thumbnail: '/img/arquitetura/01_Estúdio_A/render_test.png'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'render',
        width: 3840,
        height: 2160,
        src: '/img/arquitetura/01_Estúdio_A/render_02.png',
        thumbnail: '/img/arquitetura/01_Estúdio_A/render_02.png',
        title: 'Exterior 2'
      },
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/01_Estúdio_A/Untitled-2.pdf',
        title: 'Descrição Geral',
        poster: '/img/arquitetura/01_Estúdio_A/Untitled-2.pdf'
      }
    ]
  },
  {
    id: 2,
    slug: 'shigeru-ban',
    title: 'Log Paper House',
    image: '/img/arquitetura/02_ShigeruBan/test_2.png',
    thumbnail: '/img/arquitetura/02_ShigeruBan/test_2.png',
    heroMedia: { width: 1280, height: 720, fit: 'contain', kind: 'model', surface: 'model' },
    thumbnailFit: 'contain',
    category: 'habitação',
    projectType: 'projeto de extensão',
    location: 'Bienal de Arquitetura de São Paulo',
    year: 2025,
    status: 'concluído',
    description: 'Documentação e montagem do projeto Log Paper House, de Shigeru Ban, na Bienal de Arquitetura de São Paulo.',
    content: 'O projeto é uma residência temporária construída com papelão e engradados de cerveja, projetada para ser sustentável e de baixo custo. Projeto modelado no sketchup, com renderização no 3DS Max/Arnold, e pós-edição no photoshop. Logo após a fase de documentação, mandei os arquivos para que fosse realizada a prancha do projeto (parte em que não tive participação) e enviada para um concurso do IABSP. A exposição foi montada em duas ocasiões: na Bienal, com auxílios de técnicos, e na FAU, apenas com os estudantes que participaram do projeto.',
    gallery: [
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/02_ShigeruBan/front_view_1_20.pdf',
        title: 'Front View 1:20',
        poster: '/img/arquitetura/02_ShigeruBan/front_view_1_20.pdf'
      },
      {
        id: 'pdf-02',
        type: 'pdf',
        src: '/img/arquitetura/02_ShigeruBan/iso_1_20.pdf',
        title: 'Iso View 1:20',
        poster: '/img/arquitetura/02_ShigeruBan/iso_1_20.pdf'
      },
            {
        id: 'pdf-03',
        type: 'pdf',
        src: '/img/arquitetura/02_ShigeruBan/left_view_1_20.pdf',
        title: 'Left View 1:20',
        poster: '/img/arquitetura/02_ShigeruBan/left_view_1_20.pdf'
      },
      {
        id: 'pdf-04',
        type: 'pdf',
        src: '/img/arquitetura/02_ShigeruBan/right_view_1_20.pdf',
        title: 'Right View 1:20',
        poster: '/img/arquitetura/02_ShigeruBan/right_view_1_20.pdf'
      },
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'render',
        width: 1280,
        height: 720,
        src: '/img/arquitetura/02_ShigeruBan/test_1.png',
        title: 'Iso Night View Render',
        thumbnail: '/img/arquitetura/02_ShigeruBan/test_1.png'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'render',
        width: 1280,
        height: 720,
        src: '/img/arquitetura/02_ShigeruBan/test_3.png',
        title: 'Front View Render',
        thumbnail: '/img/arquitetura/02_ShigeruBan/test_3.png'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'photo',
        width: 1600,
        height: 1200,
        src: '/img/arquitetura/02_ShigeruBan/build.jpg',
        title: 'Front View Render',
        thumbnail: '/img/arquitetura/02_ShigeruBan/build.jpg'
      }
    ]
  },
  {
    id: 3,
    slug: 'terracota',
    title: 'Interior Terracota',
    image: '/img/arquitetura/03_Interior_Terracota/untitled.png',
    thumbnail: '/img/arquitetura/03_Interior_Terracota/untitled.png',
    heroMedia: { width: 1920, height: 1080, fit: 'contain', kind: 'render', surface: 'auto' },
    category: 'habitação',
    projectType: 'projeto pessoal',
    location: '-',
    year: 2024,
    status: 'projeto',
    description: 'Render feito no blender, de uma cena simples de um canto de sala',
    content: 'O projeto explora a paleta de cores terracota, com muxarabis e texturas rústicas, criando um ambiente acolhedor. Foi um dos primeiros projetos que fiz para retomar minhas atividades no Blender, relembrando alguns conceitos que aprendi durante o ensino médio. Foi rápido e divertido.',
    gallery: []
  },
  {
    id: 4,
    slug: 'projeto-2',
    title: 'Edifício Flamboyant',
    image: '/img/arquitetura/04_Projeto2/Image.png',
    thumbnail: '/img/arquitetura/04_Projeto2/Image.png',
    heroMedia: { width: 2560, height: 1440, fit: 'contain', kind: 'render', surface: 'auto' },
    category: 'Uso misto',
    projectType: 'projeto acadêmico',
    location: 'são paulo - sp',
    year: 2024,
    status: 'concluído',
    description: 'Edifício de uso misto localizado em São Paulo, com áreas comerciais no térreo e residenciais nos andares superiores.',
    content: 'Projeto realizado na disciplina de Projeto II. Feito no Archicad e renderizado no D5 Render. Este projeto, desenvolvido na disciplina de Projeto II, foi um divisor de águas para mim. Foi o momento em que eu percebi: diante do rigor do professor Spadoni, percebi o abismo de conhecimento que ainda existia entre a minha visão de aluno, a realidade da arquitetura e a visão do professor. Longe de me desanimar, esse choque de realidade, somado ao apoio fundamental do monitor da disciplina, me fez mergulhar de cabeça no processo. Foi minha primeira experiência séria utilizando o Archicad, onde cada parede e cada linha me provocavam a buscar um propósito. O texto do Rafael Moneo sobre a arbitrariedade da arquitetura, recomendado pelo monitor, foi ímpar nesse sentido. Busquei o real, o absoluto, tentando traduzir no software o nível de detalhe que o projeto exigia. Mais do que um trabalho acadêmico, foi o projeto onde aprendi um pedaço do que significa projetar.',
    gallery: [            
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'render',
        width: 2560,
        height: 1440,
        src: '/img/arquitetura/04_Projeto2/image2.png',
        title: 'Front View Render',
        thumbnail: '/img/arquitetura/04_Projeto2/image2.png'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'plan',
        width: 2288,
        height: 1533,
        src: '/img/arquitetura/04_Projeto2/implantação.1.png',
        title: 'Implantação',
        thumbnail: '/img/arquitetura/04_Projeto2/implantação.1.png'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'plan',
        width: 9449,
        height: 5315,
        src: '/img/arquitetura/04_Projeto2/Plantas23.jpg',
        title: 'Plantas Andares 2 e 3',
        thumbnail: '/img/arquitetura/04_Projeto2/Plantas23.jpg'
      },
      {
        id: 'img-04',
        type: 'image',
        mediaKind: 'diagram',
        width: 1129,
        height: 1743,
        src: '/img/arquitetura/04_Projeto2/Santa_Cecília.png',
        title: 'Localização Bairro',
        thumbnail: '/img/arquitetura/04_Projeto2/Santa_Cecília.png'
      }
    ]
  },
  {
    id: 5,
    slug: 'ed-solaris',
    title: 'Edifício Solaris',
    image: '/img/arquitetura/05_EdConstrução/unnamed.jpg',
    thumbnail: '/img/arquitetura/05_EdConstrução/unnamed.jpg',
    heroMedia: { width: 1024, height: 572, fit: 'contain', kind: 'render', surface: 'auto' },
    category: 'corporativo',
    projectType: 'projeto acadêmico',
    location: 'são paulo - sp',
    year: 2025,
    status: 'projeto',
    description: 'Edifício corporativo com restaurante na cobertura.',
    content: 'Projeto realizado na disciplina de Construção IV, explorando técnicas elementares de construção, detalhamento de revestimentos (os quais não foram adicionadas aqui), caimento de telhados, e escoamento d\'água.',
    gallery: [
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/05_EdConstrução/building_logo.pdf',
        title: 'Logo',
        poster: '/img/arquitetura/05_EdConstrução/building_logo.pdf'
      },
      {
        id: 'pdf-02',
        type: 'pdf',
        src: '/img/arquitetura/05_EdConstrução/Cobertura-A4 (5).pdf',
        title: 'Planta da Cobertura',
        poster: '/img/arquitetura/05_EdConstrução/Cobertura-A4 (5).pdf'
      }
    ]
  },
  {
    id: 6,
    slug: 'casa-do-lago',
    title: 'Casa do Lago',
    image: '/img/arquitetura/06_casa_do_lago/2_ps_pp.png',
    thumbnail: '/img/arquitetura/06_casa_do_lago/2_ips.png',
    thumbnailMedia: { width: 1920, height: 1080 },
    heroMedia: { width: 1920, height: 1080, fit: 'contain', kind: 'render', surface: 'auto' },
    category: 'habitação unifamiliar',
    projectType: 'projeto pessoal',
    location: 'uberlândia - mg',
    year: 2026,
    status: 'projeto',
    description: 'Projeto realizado para portfólio, de uma casa de campo localizada às margens de um lago, com grandes janelas e integração com a natureza.',
    content: 'Projeto idealizado com desenhos à mão, modelado inicialmente no rhino, para idealização do espaço, com os terrenos e o lago traçados geoespacialmente pelo QGIS, e com os renders interiores feitos no 3DS Max, junto ao Corona Renderer, com os renders pós-editados no photoshop. Tempo de projeto: 2 semanas.',
    gallery: [
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/06_casa_do_lago/rascunhos de projeto.pdf',
        title: 'rascunhos de projeto',
        poster: '/img/arquitetura/06_casa_do_lago/rascunhos de projeto.pdf'
      },
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'render',
        width: 1536,
        height: 1024,
        src: '/img/arquitetura/06_casa_do_lago/2.png',
        title: 'Render Exterior',
        thumbnail: '/img/arquitetura/06_casa_do_lago/2.png'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'render',
        width: 1536,
        height: 1024,
        src: '/img/arquitetura/06_casa_do_lago/2_ip.png',
        title: 'Render Interior',
        thumbnail: '/img/arquitetura/06_casa_do_lago/2_ip.png'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'render',
        width: 1920,
        height: 1080,
        src: '/img/arquitetura/06_casa_do_lago/2_ips.png',
        title: 'Render Conceitual',
        thumbnail: '/img/arquitetura/06_casa_do_lago/2_ips.png'
      },
      {
        id: 'pdf-02',
        type: 'pdf',
        src: '/img/arquitetura/06_casa_do_lago/01_plantas/01_plantas.pdf',
        title: 'Plantas de Projeto',
        thumbnail: '/img/arquitetura/06_casa_do_lago/01_plantas/01_plantas.pdf'
      },
      {
        id: 'pdf-03',
        type: 'pdf',
        src: '/img/arquitetura/06_casa_do_lago/02_cortes/02_cortes.pdf',
        title: 'Cortes de Projeto',
        thumbnail: '/img/arquitetura/06_casa_do_lago/02_cortes/02_cortes.pdf'
      }
    ]
  },
  {
    id: 7,
    slug: 'desenhos',
    title: 'Desenhos',
    image: '/img/desenhos/Untitled-1.png',
    thumbnail: '/img/desenhos/Untitled-2.png',
    thumbnailMedia: { width: 2000, height: 2000 },
    heroMedia: { width: 2000, height: 2700, fit: 'contain', kind: 'drawing', surface: 'mat' },
    thumbnailFit: 'contain',
    category: 'desenhos',
    projectType: 'projeto pessoal',
    location: '-',
    year: '-',
    status: 'concluído',
    description: 'Alguns desenhos aleatórios, feitos à mão, outros digitais...',
    content: 'Conteúdo completo sobre os desenhos...',
    gallery: [
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'drawing',
        width: 2000,
        height: 2700,
        src: '/img/desenhos/Untitled-1.png',
        title: 'Desenho 01',
        thumbnail: '/img/desenhos/Untitled-1.png'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'drawing',
        width: 5334,
        height: 3000,
        src: '/img/desenhos/cow-1.png',
        title: 'Desenho 02',
        thumbnail: '/img/desenhos/cow-1.png'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'drawing',
        width: 4960,
        height: 3508,
        src: '/img/desenhos/salmao.png',
        title: 'Desenho 03',
        thumbnail: '/img/desenhos/salmao.png'
      },
      {
        id: 'img-04',
        type: 'image',
        mediaKind: 'drawing',
        width: 2000,
        height: 2000,
        src: '/img/desenhos/Untitled-2.png',
        title: 'Desenho 04',
        thumbnail: '/img/desenhos/Untitled-2.png'
      }
    ]
  },
  {
    id: 8,
    slug: 'objetos-3d',
    title: 'Objetos 3D',
    image: '/img/objetos/02_REDblueChair/render_5.jpg',
    thumbnail: '/img/objetos/02_REDblueChair/render_5.jpg',
    heroMedia: { width: 2560, height: 1440, fit: 'contain', kind: 'render', surface: 'studio' },
    contextLayout: 'paired-prose',
    category: 'Objeto 3D',
    projectType: 'projeto pessoal',
    location: '-',
    year: '–',
    status: 'concluído',
    description: 'Coleção de modelagens 3D: Red Blue Chair, inspirada na obra de Gerrit Rietveld; MB Wassily, inspirada na obra de Marcel Breuer; Postal Mail, uma caixa de correio com texturização detalhada; Eero Saarinen Womb, inspirada na obra de Eero Saarinen; e um fone de ouvido.',
    content: 'A Red Blue Chair, a MB Wassily, a Eero Saarinen Womb e o fone de ouvido foram feitos no 3DS Max, com renderização no Arnold. O Postal Mail foi feito no Blender, renderizado no Cycles e recebeu texturas criadas no Substance Painter. Esse último foi também um projeto para relembrar e retomar meus estudos no Blender, recordando o tempo em que era comum fazer animações na escola.',
    gallery: [
      {
        id: 'red-blue-chair-cover',
        type: 'image',
        mediaKind: 'render',
        width: 2560,
        height: 1440,
        src: '/img/objetos/02_REDblueChair/render_5.jpg',
        title: 'Red Blue Chair — Render 01',
        thumbnail: '/img/objetos/02_REDblueChair/render_5.jpg'
      },
      {
        id: 'red-blue-chair-02',
        type: 'image',
        mediaKind: 'render',
        width: 2560,
        height: 1440,
        src: '/img/objetos/02_REDblueChair/render_3.jpg',
        title: 'Red Blue Chair — Render 02',
        thumbnail: '/img/objetos/02_REDblueChair/render_3.jpg'
      },
      {
        id: 'mb-wassily-cover',
        type: 'image',
        mediaKind: 'render',
        width: 1920,
        height: 1080,
        src: '/img/objetos/03_MBWassily/02_renders/1.jpg',
        title: 'MB Wassily — Render 01',
        thumbnail: '/img/objetos/03_MBWassily/02_renders/1.jpg'
      },
      {
        id: 'mb-wassily-02',
        type: 'image',
        mediaKind: 'render',
        width: 1920,
        height: 1080,
        src: '/img/objetos/03_MBWassily/02_renders/2.jpg',
        title: 'MB Wassily — Render 02',
        thumbnail: '/img/objetos/03_MBWassily/02_renders/2.jpg'
      },
      {
        id: 'postal-mail-cover',
        type: 'image',
        mediaKind: 'render',
        width: 1600,
        height: 1016,
        src: '/img/objetos/04_Post_Mail_Texture_Painting/1.png',
        title: 'Postal Mail — Render',
        thumbnail: '/img/objetos/04_Post_Mail_Texture_Painting/1.png'
      },
      {
        id: 'postal-mail-video',
        type: 'video',
        mediaKind: 'video',
        width: 960,
        height: 1920,
        duration: 10.04,
        src: '/img/objetos/04_Post_Mail_Texture_Painting/05_DaVinci/final_07.mp4',
        title: 'Postal Mail — Cena de Movimento',
        poster: '/img/objetos/04_Post_Mail_Texture_Painting/2.png',
        thumbnail: '/img/objetos/04_Post_Mail_Texture_Painting/2.png'
      },
      {
        id: 'eero-saarinen-womb-cover',
        type: 'image',
        mediaKind: 'render',
        width: 3840,
        height: 2160,
        src: '/img/objetos/05_EeroSaarinenWomb/02_renders/1.jpg',
        title: 'Eero Saarinen Womb — Render 01',
        thumbnail: '/img/objetos/05_EeroSaarinenWomb/02_renders/1.jpg'
      },
      {
        id: 'eero-saarinen-womb-02',
        type: 'image',
        mediaKind: 'render',
        width: 3840,
        height: 2160,
        src: '/img/objetos/05_EeroSaarinenWomb/02_renders/2.jpg',
        title: 'Eero Saarinen Womb — Render 02',
        thumbnail: '/img/objetos/05_EeroSaarinenWomb/02_renders/2.jpg'
      },
      {
        id: 'eero-saarinen-womb-03',
        type: 'image',
        mediaKind: 'render',
        width: 3840,
        height: 2160,
        src: '/img/objetos/05_EeroSaarinenWomb/02_renders/3.jpg',
        title: 'Eero Saarinen Womb — Render 03',
        thumbnail: '/img/objetos/05_EeroSaarinenWomb/02_renders/3.jpg'
      },
      {
        id: 'earphone-cover',
        type: 'image',
        mediaKind: 'render',
        width: 2560,
        height: 1440,
        src: '/img/objetos/07_Earphone/02_renders/1.jpg',
        title: 'Earphone — Render 01',
        thumbnail: '/img/objetos/07_Earphone/02_renders/1.jpg'
      },
      {
        id: 'earphone-02',
        type: 'image',
        mediaKind: 'render',
        width: 2560,
        height: 1440,
        src: '/img/objetos/07_Earphone/02_renders/2.jpg',
        title: 'Earphone — Render 02',
        thumbnail: '/img/objetos/07_Earphone/02_renders/2.jpg'
      }
    ]
  },
  {
    id: 13,
    slug: 'escola',
    title: 'Escola',
    image: '/img/arquitetura/07_Escola/implantacao.png',
    thumbnail: '/img/arquitetura/07_Escola/implantacao.png',
    heroMedia: { width: 6000, height: 3375, fit: 'contain', kind: 'plan', surface: 'mat' },
    thumbnailFit: 'contain',
    category: 'edifício público',
    projectType: 'projeto acadêmico',
    location: 'são paulo - sp',
    year: 2026,
    status: 'concluído',
    description: 'Trabalho feito para a disciplina AUP0193 - Optativa/Projeto IV',
    content: 'O trabalho contemplou diversas partes de execução: Pesquisa, Modelgem, Renderização, e design da prancha resumo. No ínicio, tivemos que pesquisar a documentação dos projetos padrões da FNDE e da FDE, para entender melhor como são projetadas as escolas em São Paulo, exigindo um nível de qualidade mínima de projeto. Infelizmente, por motivos que vão além do escopo da disciplina, o tempo de projeto foi relativamente pequeno para um programa relativamente complexo. Foi um grande desafio, mas foi uma ótima experiência de aprendizado, principalmente sobre o software Revit, onde foi realizado praticamente todo o projeto, e pós-editado no Photoshop.', 
    gallery: [
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/07_Escola/conjunto1.pdf',
        title: 'Leitura de Território',
        poster: '/img/arquitetura/07_Escola/base_reading/conjunto1.pdf'
      },
      {
        id: 'pdf-02',
        type: 'pdf',
        src: '/img/arquitetura/07_Escola/Entrega_Optativa_Final_R00.pdf',
        title: 'Entrega Final',
        poster: '/img/arquitetura/07_Escola/Entrega_Optativa_Final_R00.pdf'
      }
    ]
  },
  {
    id: 14,
    slug: 'escola-lele',
    title: 'Escola Transitória Modelo Rural',
    image: '/img/arquitetura/08_lele/explodida4.png',
    thumbnail: '/img/arquitetura/08_lele/explodida4.png',
    heroMedia: { width: 3308, height: 1666, fit: 'contain', kind: 'axonometric', surface: 'paper' },
    thumbnailFit: 'contain',
    category: 'edifício público',
    projectType: 'projeto acadêmico',
    location: 'abadiânia - go',
    year: 2025,
    status: 'concluído',
    description: 'Trabalho feito como parte do método avaliativo da disciplina de Arquitetura e Insdústria',
    content: 'O trabalho contemplou diversas partes de execução: Pesquisa, Modelgem, Renderização, e design da prancha resumo. No ínicio, tinhamos que documentar de forma precisa e fidedigna a obra de Lelé, explicando cada componente, fazendo também uma maquete de um elemento construtivo que tivemos um maior interesse, no qual foi escolhido a viga de um perfil complexo. Fizemos também um modelo 3D, 1:1, com fins de aprofundar nosso conhecimento em relação à obra. Foi uma ótima experiência de aprendizado em diversas áreas: InDesign, Photoshop, Sketchup, Layout(SKP), D5 Renderer, Enscape e Illustrator', 
    gallery: [
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/08_lele/lelé-A2-v6.pdf',
        title: 'Prancha A2',
        poster: '/img/arquitetura/08_lele/lelé-A2-v6.pdf'
      },
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'render',
        width: 1920,
        height: 1080,
        src: '/img/arquitetura/08_lele/Enscape_2025-04-28-17-14-02.png',
        title: 'Render Exterior',
        poster: '/img/arquitetura/08_lele/Enscape_2025-04-28-17-14-02.png'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'render',
        width: 1920,
        height: 1080,
        src: '/img/arquitetura/08_lele/test.png',
        title: 'Render Estilizado Exterior',
        poster: '/img/arquitetura/08_lele/test.png'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'render',
        width: 2160,
        height: 1215,
        src: '/img/arquitetura/08_lele/Image(1).png',
        title: 'Render Interior',
        poster: '/img/arquitetura/08_lele/Image(1).png'
      },
    ]
  },
  {
    id: 15,
    slug: 'biblioteca-aml',
    title: 'Biblioteca Alceu Amoroso Lima',
    image: '/img/arquitetura/09_Biblioteca_AML/desenho_geral.png',
    thumbnail: '/img/arquitetura/09_Biblioteca_AML/desenho_geral.png',
    heroMedia: { width: 1280, height: 700, fit: 'contain', kind: 'drawing', surface: 'mat' },
    thumbnailFit: 'contain',
    category: 'edifício público',
    projectType: 'projeto acadêmico',
    location: 'são paulo - sp',
    year: 2026,
    status: 'concluído',
    description: 'Trabalho feito como parte do método avaliativo da disciplina de Conforto IV',
    content: 'O trabalho contemplou uma nova abordagem de análise térmica a partir do uso de plugins do Rhinoceros como o LadyBug e o Honeybee. Enquanto isso, a modelagem do edifício foi feita a partir de plantas públicas, achadas em sites da internet, e modeladas no Sketchup, com base também nas medições feitas em campo. O projeto foi uma experiência muito enriquecedora e uma forte demonstração da capacidade desses plugnis.', 
    gallery: [
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/09_Biblioteca_AML/analise_antes.pdf',
        title: 'Análise Térmica Antes da Intervenção com Brises',
        poster: '/img/arquitetura/09_Biblioteca_AML/analise_antes.pdf'
      },
      {
        id: 'pdf-02',
        type: 'pdf',
        src: '/img/arquitetura/09_Biblioteca_AML/analise_depois.pdf',
        title: 'Análise Térmica Depois da Intervenção com Brises',
        poster: '/img/arquitetura/09_Biblioteca_AML/analise_depois.pdf'
      },
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'drawing',
        width: 1280,
        height: 700,
        src: '/img/arquitetura/09_Biblioteca_AML/desenho_geral.png',
        title: 'Desenho Geral',
        poster: '/img/arquitetura/09_Biblioteca_AML/desenho_geral.png'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'diagram',
        width: 2132,
        height: 1306,
        src: '/img/arquitetura/09_Biblioteca_AML/building_3D_antes.png',
        title: 'Building 3D Antes da Intervenção com Brises',
        poster: '/img/arquitetura/09_Biblioteca_AML/building_3D_antes.png'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'diagram',
        width: 2116,
        height: 1292,
        src: '/img/arquitetura/09_Biblioteca_AML/building_3D_depois.png',
        title: 'Building 3D Depois da Intervenção com Brises',
        poster: '/img/arquitetura/09_Biblioteca_AML/building_3D_depois.png'
      },
      {
        id: 'img-04',
        type: 'image',
        mediaKind: 'section',
        width: 2116,
        height: 1006,
        src: '/img/arquitetura/09_Biblioteca_AML/corte_3D_antes.png',
        title: 'Corte 3D Antes da Intervenção com Brises',
        poster: '/img/arquitetura/09_Biblioteca_AML/corte_3D_antes.png'
      },
      {
        id: 'img-05',
        type: 'image',
        mediaKind: 'section',
        width: 2110,
        height: 994,
        src: '/img/arquitetura/09_Biblioteca_AML/corte_3D_depois.png',
        title: 'Corte 3D Depois da Intervenção com Brises',
        poster: '/img/arquitetura/09_Biblioteca_AML/corte_3D_depois.png'
      },
      {
        id: 'img-06',
        type: 'image',
        mediaKind: 'diagram',
        width: 3748,
        height: 2383,
        src: '/img/arquitetura/09_Biblioteca_AML/termo_building.png',
        title: 'Edifício sobre análise de incidência solar durante o ano todo',
        poster: '/img/arquitetura/09_Biblioteca_AML/termo_building.png'
      },
      {
        id: 'img-07',
        type: 'image',
        mediaKind: 'diagram',
        width: 3933,
        height: 2381,
        src: '/img/arquitetura/09_Biblioteca_AML/termo_building_2.png',
        title: 'Edifício sobre análise de incidência solar durante o ano todo, ângulo 2',
        poster: '/img/arquitetura/09_Biblioteca_AML/termo_building_2.png'
      },
    ]
  },
  {
    id: 16,
    slug: 'projeto-da-paisagem',
    title: 'Projeto da Paisagem',
    image: '/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-CORTE_POS_EDT.png',
    thumbnail: '/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-CORTE_POS_EDT.png',
    heroMedia: { width: 3840, height: 2160, fit: 'contain', kind: 'section', surface: 'dark' },
    thumbnailFit: 'contain',
    category: 'paisagismo',
    projectType: 'projeto acadêmico',
    location: 'são paulo - sp',
    year: 2026,
    status: 'concluído',
    description: 'Projeto desenvolvido para a disciplina de Planejamento Urbano e Projeto da Paisagem.',
    content: 'Minha participação no processo concentrou-se no desenvolvimento das plantas e cortes e do TensoGen, um script em Python para Grasshopper que gera tensoestruturas para serem inseridas no parque. O corte foi desenhado no CAD a partir do perfil do terreno obtido com dados LiDAR e, posteriormente, recebeu pós-edição no Photoshop. Além das tensoestruturas, o projeto contava com a consolidação de caminhos pré-existentes (caminhos do desejo), e também a elaboração de espelhos d\'águas e tobogãs de concreto como forma alternativa da rampa.',
    gallery: [
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'plan',
        width: 3840,
        height: 2160,
        src: '/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-PLANTA.png',
        title: 'Planta da Proposta',
        thumbnail: '/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-PLANTA.png'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'section',
        width: 3840,
        height: 2160,
        src: '/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-CORTE_POS_EDT.png',
        title: 'Corte da Proposta',
        thumbnail: '/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-CORTE_POS_EDT.png'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'diagram',
        width: 2458,
        height: 1404,
        src: '/img/arquitetura/10_Projeto_da_Paisagem/TensoGen_gh.png',
        title: 'TensoGen - Script no Grasshopper',
        thumbnail: '/img/arquitetura/10_Projeto_da_Paisagem/TensoGen_gh.png'
      },
      {
        id: 'img-04',
        type: 'image',
        mediaKind: 'render',
        width: 2497,
        height: 1498,
        src: '/img/arquitetura/10_Projeto_da_Paisagem/TensoGen_output.png',
        title: 'TensoGen - Resultado',
        thumbnail: '/img/arquitetura/10_Projeto_da_Paisagem/TensoGen_output.png'
      }
    ]
  },
  {
    id: 17,
    slug: 'matriz',
    title: 'Matriz',
    image: '/img/arquitetura/11_Matriz/render-praca-roosevelt.jpg',
    thumbnail: '/img/arquitetura/11_Matriz/render-praca-roosevelt.jpg',
    heroMedia: { width: 1376, height: 768, fit: 'contain', kind: 'render', surface: 'auto' },
    category: 'espaço público',
    projectType: 'competição',
    competition: 'Terra Viva Competitions',
    searchKeywords: ['competições', 'concurso', 'praça roosevelt', 'quiosque', 'pavilhão', '117286_1'],
    location: 'são paulo - sp',
    year: 2026,
    status: 'concluído',
    description: 'Proposta para o concurso Terra Viva Competitions que reinterpreta o quiosque na Praça Roosevelt como infraestrutura aberta, expansível e climática.',
    content: 'Desenvolvido para o concurso Terra Viva Competitions tendo a Praça Roosevelt, em São Paulo, como campo de estudo, o projeto parte de uma condição recorrente nas cidades contemporâneas: espaços públicos intensamente mineralizados, onde o predomínio do concreto e a escassez de vegetação acentuam o desconforto térmico. Mesmo diante dessas restrições climáticas, a praça é vivida diariamente por moradores, estudantes, artistas, atores, transeuntes e agentes públicos — coexistência que revela o potencial de transformar o conforto ambiental em motor da vida coletiva. Matriz reinterpreta o quiosque como uma infraestrutura aberta, na interseção entre usos sociais e questões ambientais. O programa articula café e balcão de vendas, sistema de captação e armazenamento de água pluvial, palco retrátil para teatro, área de banho — com lona retrátil integrada à cobertura que pode ser removida para formar uma piscina ao nível do piso — e um pequeno galpão de jardinagem voltado às hortas comunitárias nos canteiros da praça. Estruturado em módulos de madeira com painéis translúcidos de policarbonato, toldo têxtil destacável, estrutura retrátil com tirantes e plataformas com caixotes de apoio, o volume se expande para além de seus limites iniciais como um pavilhão no qual piso e cobertura definem ativamente os usos, adaptando-se ao ritmo das horas, das estações e dos encontros urbanos.',
    gallery: [
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'drawing',
        width: 2508,
        height: 1198,
        src: '/img/arquitetura/11_Matriz/perspectiva-modulo.jpg',
        title: 'Perspectiva Conceitual — Módulo Compacto',
        thumbnail: '/img/arquitetura/11_Matriz/perspectiva-modulo.jpg'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'diagram',
        width: 2094,
        height: 1348,
        src: '/img/arquitetura/11_Matriz/insercao-urbana.jpg',
        title: 'Inserção Urbana — Praça Roosevelt e Triângulo Histórico',
        thumbnail: '/img/arquitetura/11_Matriz/insercao-urbana.jpg'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'plan',
        width: 1289,
        height: 1891,
        src: '/img/arquitetura/11_Matriz/implantacao.jpg',
        title: 'Implantação — Praça Roosevelt',
        thumbnail: '/img/arquitetura/11_Matriz/implantacao.jpg'
      },
      {
        id: 'img-04',
        type: 'image',
        mediaKind: 'plan',
        width: 3508,
        height: 2481,
        src: '/img/arquitetura/11_Matriz/plantas.jpg',
        title: 'Plantas — Configurações Expandida e Compacta',
        thumbnail: '/img/arquitetura/11_Matriz/plantas.jpg'
      },
      {
        id: 'img-05',
        type: 'image',
        mediaKind: 'section',
        width: 3508,
        height: 2481,
        src: '/img/arquitetura/11_Matriz/cortes.jpg',
        title: 'Cortes Transversais',
        thumbnail: '/img/arquitetura/11_Matriz/cortes.jpg'
      },
      {
        id: 'img-06',
        type: 'image',
        mediaKind: 'axonometric',
        width: 1900,
        height: 3000,
        src: '/img/arquitetura/11_Matriz/axonometria-explodida.jpg',
        title: 'Axonometria Explodida — Sistema Construtivo',
        thumbnail: '/img/arquitetura/11_Matriz/axonometria-explodida.jpg'
      },
      {
        id: 'img-07',
        type: 'image',
        mediaKind: 'axonometric',
        width: 4096,
        height: 2504,
        src: '/img/arquitetura/11_Matriz/axonometria-compacta.jpg',
        title: 'Axonometria — Configuração Compacta',
        thumbnail: '/img/arquitetura/11_Matriz/axonometria-compacta.jpg'
      },
      {
        id: 'img-08',
        type: 'image',
        mediaKind: 'axonometric',
        width: 4096,
        height: 2504,
        src: '/img/arquitetura/11_Matriz/axonometria-expandida.jpg',
        title: 'Axonometria — Configuração Expandida',
        thumbnail: '/img/arquitetura/11_Matriz/axonometria-expandida.jpg'
      },
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/11_Matriz/prancha-matriz.pdf',
        title: 'Prancha Completa — Concurso Terra Viva (117286_1)',
        poster: '/img/arquitetura/11_Matriz/prancha-matriz.pdf'
      }
    ]
  },
  {
    id: 18,
    slug: 'iluminacao-experienciada',
    title: 'Iluminação Experienciada — Igreja da Pampulha',
    image: '/img/arquitetura/12_Iluminacao_Experienciada/render-d5-exterior.jpg',
    thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/render-d5-exterior.jpg',
    heroMedia: { width: 1573, height: 1132, fit: 'contain', kind: 'render', surface: 'auto' },
    category: 'edifício público',
    projectType: 'projeto de extensão',
    location: 'belo horizonte - mg',
    year: 2026,
    publishedAt: '2026-12-15',
    status: 'concluído',
    collaboration: 'FAU-USP · PUC Minas Poços de Caldas',
    searchKeywords: ['aex', 'extensão', 'pampulha', 'oscar niemeyer', 'igreja são francisco de assis', 'iluminação natural', 'ladybug', 'honeybee', 'maquete física', 'impressão 3d', 'rhino', 'sketchup', 'fau-usp'],
    description: 'Atividade de Extensão (AEX) entre FAU-USP e PUC Minas dedicada à modelagem física e virtual e à análise qualitativa e quantitativa da iluminação natural na Igreja da Pampulha, de Oscar Niemeyer.',
    content: 'Desenvolvida em dezembro de 2026 como Atividade de Extensão (AEX) em parceria entre a FAU-USP e a PUC Minas (campus Poços de Caldas), a pesquisa investigou a incidência e a distribuição da iluminação natural na Igreja de São Francisco de Assis (Igreja da Pampulha), de Oscar Niemeyer. Minha atuação atravessou quase todas as etapas do modelo digital em SketchUp e Rhinoceros, a montagem da maquete física desmontável em escala 1:100 produzida com impressão 3D e corte a laser, o croqui inicial de leitura do edifício e, em destaque, toda a bateria de simulações ambientais em Ladybug e Honeybee — avaliando horas de sol direto, radiação solar incidente, iluminância útil (UDI), autonomia de luz natural (DA), temperatura radiante média, umidade relativa e conforto adaptativo das zonas internas. O arquivo reúne ainda os registros da maquete final e renderizações em D5 desenvolvidas pela equipe para documentar a atmosfera luminosa do interior e da relação com a lagoa.',
    gallery: [
      {
        id: 'img-01',
        type: 'image',
        mediaKind: 'diagram',
        width: 3204,
        height: 1235,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/ladybug-horas-sol-direto.jpg',
        title: 'Ladybug + Honeybee — Horas de Sol Direto (Autoria: Fernando Braga)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/ladybug-horas-sol-direto.jpg'
      },
      {
        id: 'img-02',
        type: 'image',
        mediaKind: 'diagram',
        width: 3204,
        height: 1235,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/ladybug-radiacao-incidente.jpg',
        title: 'Ladybug + Honeybee — Radiação Solar Incidente (Autoria: Fernando Braga)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/ladybug-radiacao-incidente.jpg'
      },
      {
        id: 'img-03',
        type: 'image',
        mediaKind: 'diagram',
        width: 3276,
        height: 1276,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/ladybug-udi-autonomia-luz.jpg',
        title: 'Ladybug + Honeybee — UDI e Autonomia de Luz Natural (Autoria: Fernando Braga)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/ladybug-udi-autonomia-luz.jpg'
      },
      {
        id: 'img-04',
        type: 'image',
        mediaKind: 'diagram',
        width: 3276,
        height: 1079,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/honeybee-conforto-adaptativo.jpg',
        title: 'Ladybug + Honeybee — Cartas de Conforto Adaptativo (Autoria: Fernando Braga)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/honeybee-conforto-adaptativo.jpg'
      },
      {
        id: 'img-05',
        type: 'image',
        mediaKind: 'diagram',
        width: 3154,
        height: 1377,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/honeybee-temperatura-umidade.jpg',
        title: 'Ladybug + Honeybee — Temperatura Radiante Média e Umidade Relativa (Autoria: Fernando Braga)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/honeybee-temperatura-umidade.jpg'
      },
      {
        id: 'img-06',
        type: 'image',
        mediaKind: 'drawing',
        width: 2664,
        height: 1438,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/croqui-fernando-braga.jpg',
        title: 'Estudo do Edifício — Croqui à Mão Livre (Autoria: Fernando Braga)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/croqui-fernando-braga.jpg'
      },
      {
        id: 'img-07',
        type: 'image',
        mediaKind: 'axonometric',
        width: 3240,
        height: 1094,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/modelo-sketchup-axonometria.jpg',
        title: 'Modelagem Digital — Axonometrias em SketchUp (Equipe FAU-USP)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/modelo-sketchup-axonometria.jpg'
      },
      {
        id: 'img-08',
        type: 'image',
        mediaKind: 'diagram',
        width: 3211,
        height: 1377,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/modelo-rhino-grasshopper.jpg',
        title: 'Modelagem Paramétrica — Abóbadas Parabólicas em Rhinoceros + Grasshopper (Equipe FAU-USP)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/modelo-rhino-grasshopper.jpg'
      },
      {
        id: 'img-09',
        type: 'image',
        mediaKind: 'model',
        width: 1717,
        height: 1142,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/fabricacao-impressao-3d.jpg',
        title: 'Fabricação Digital — Componentes Impressos em 3D para Montagem (Escala 1:100)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/fabricacao-impressao-3d.jpg'
      },
      {
        id: 'img-10',
        type: 'image',
        mediaKind: 'model',
        width: 1555,
        height: 1071,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/maquete-fisica-fachada.jpg',
        title: 'Maquete Física 1:100 — Fachada Principal e Brises (FAU-USP)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/maquete-fisica-fachada.jpg'
      },
      {
        id: 'img-11',
        type: 'image',
        mediaKind: 'model',
        width: 1573,
        height: 1071,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/maquete-fisica-portinari.jpg',
        title: 'Maquete Física 1:100 — Fachada Posterior e Painel de Portinari (FAU-USP)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/maquete-fisica-portinari.jpg'
      },
      {
        id: 'img-12',
        type: 'image',
        mediaKind: 'model',
        width: 1505,
        height: 1079,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/maquete-fisica-interior.jpg',
        title: 'Maquete Física 1:100 — Seção Desmontável e Nave Interna (FAU-USP)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/maquete-fisica-interior.jpg'
      },
      {
        id: 'img-13',
        type: 'image',
        mediaKind: 'render',
        width: 1573,
        height: 1132,
        src: '/img/arquitetura/12_Iluminacao_Experienciada/render-d5-interior.jpg',
        title: 'Simulação D5 — Iluminação Natural Interior e Mural de Portinari (Render: Felipe Annoni / Equipe AEX)',
        thumbnail: '/img/arquitetura/12_Iluminacao_Experienciada/render-d5-interior.jpg'
      },
      {
        id: 'pdf-01',
        type: 'pdf',
        src: '/img/arquitetura/12_Iluminacao_Experienciada/caderno-aex-iluminacao-experienciada.pdf',
        title: 'Caderno Completo AEX — Iluminação Experienciada (FAU-USP & PUC Minas)',
        poster: '/img/arquitetura/12_Iluminacao_Experienciada/caderno-aex-iluminacao-experienciada.pdf'
      }
    ]
  },
]

// Extrair categorias, localizações e anos únicos automaticamente
export const getCategories = (locale = DEFAULT_LOCALE) => [...new Set(projects.map(p => p.category))]
  .sort((a, b) => translateTaxonomyValue('category', a, locale).localeCompare(
    translateTaxonomyValue('category', b, locale),
    getLocaleMeta(locale).intlLocale,
  ))
export const getProjectTypes = (locale = DEFAULT_LOCALE) => [...new Set(projects.map(p => p.projectType))]
  .sort((a, b) => translateTaxonomyValue('projectType', a, locale).localeCompare(
    translateTaxonomyValue('projectType', b, locale),
    getLocaleMeta(locale).intlLocale,
  ))
export const getLocations = (locale = DEFAULT_LOCALE) => [...new Set(projects.map(p => p.location))]
  .filter(l => l && l !== '-')
  .sort((a, b) => translateTaxonomyValue('location', a, locale).localeCompare(
    translateTaxonomyValue('location', b, locale),
    getLocaleMeta(locale).intlLocale,
  ))
export const getYears = () => [...new Set(projects.map(p => p.year))]
  .filter((year) => Number.isFinite(Number(year)))
  .sort((a, b) => Number(b) - Number(a))
export const getStatus = () => [...new Set(projects.map(p => p.status))]

export const normalizeText = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()

export const isMeaningfulValue = (value) => {
  const normalized = String(value ?? '').trim()
  return Boolean(normalized) && !['-', '–', '—'].includes(normalized)
}

export const getProjectYearLabel = (year, locale = DEFAULT_LOCALE) => (
  isMeaningfulValue(year) ? String(year) : getDictionary(locale).projectDetail.archiveYearFallback
)

export const getProjectSearchString = (project, locale = DEFAULT_LOCALE) => normalizeText([
  project.title,
  project.baseTitle || '',
  project.slug,
  project.projectType,
  translateTaxonomyValue('projectType', project.projectType, locale),
  project.competition || '',
  ...(project.searchKeywords || []),
  ...(project.localizedSearchKeywords || []),
  project.category,
  translateTaxonomyValue('category', project.category, locale),
  isMeaningfulValue(project.location) ? project.location : '',
  isMeaningfulValue(project.location) ? translateTaxonomyValue('location', project.location, locale) : '',
  isMeaningfulValue(project.year) ? project.year : '',
  project.status,
  translateTaxonomyValue('status', project.status, locale),
].join(' '))

export const formatLabel = (value, locale = DEFAULT_LOCALE) => {
  if (!isMeaningfulValue(value)) return getDictionary(locale).projectDetail.noLocationFallback
  const text = String(value).trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const formatTaxonomyLabel = (kind, value, locale = DEFAULT_LOCALE) => {
  if (!isMeaningfulValue(value)) return getDictionary(locale).projectDetail.noLocationFallback
  return translateTaxonomyValue(kind, value, locale)
}

export const getLocalizedProjects = (locale = DEFAULT_LOCALE) => (
  projects.map((project) => localizeProject(project, locale))
)

// Buscar projeto por slug
export const getProjectBySlug = (slug, locale = DEFAULT_LOCALE) => {
  const found = projects.find(p => p.slug === slug)
  return found ? localizeProject(found, locale) : null
}

export const getProjectHeroMedia = (project) => {
  const meta = project?.heroMedia || {}
  const width = Number.isFinite(meta.width) && meta.width > 0 ? meta.width : 16
  const height = Number.isFinite(meta.height) && meta.height > 0 ? meta.height : 9
  return {
    width,
    height,
    ratio: width / height,
    aspectRatio: `${width} / ${height}`,
    fit: meta.fit || 'contain',
    kind: meta.kind || 'render',
    surface: meta.surface || 'auto',
    focalPoint: meta.focalPoint || 'center',
  }
}

export const getProjectContextLayout = (project) => {
  if (project?.contextLayout) return project.contextLayout
  const leadText = String(project?.editorialLead || project?.description || '').trim()
  const bodyText = String(project?.content || '').trim()
  if (leadText.length > 165) return 'paired-prose'
  if (bodyText.length > 440) return 'editorial-stack'
  return 'editorial-split'
}
