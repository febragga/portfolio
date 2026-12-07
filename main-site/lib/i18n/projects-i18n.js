export const TAXONOMY_TRANSLATIONS = {
  projectType: {
    'projeto acadêmico': {
      pt: 'Projeto acadêmico',
      en: 'Academic project',
      fr: 'Projet académique',
    },
    'projeto de extensão': {
      pt: 'Projeto de extensão',
      en: 'Extension project',
      fr: 'Projet d’extension',
    },
    'projeto pessoal': {
      pt: 'Projeto pessoal',
      en: 'Personal project',
      fr: 'Projet personnel',
    },
    'competição': {
      pt: 'Competição',
      en: 'Competition',
      fr: 'Concours',
    },
  },
  category: {
    comercial: {
      pt: 'Comercial',
      en: 'Commercial',
      fr: 'Commercial',
    },
    habitação: {
      pt: 'Habitação',
      en: 'Housing',
      fr: 'Logement',
    },
    'Uso misto': {
      pt: 'Uso misto',
      en: 'Mixed-use',
      fr: 'Usage mixte',
    },
    corporativo: {
      pt: 'Corporativo',
      en: 'Corporate',
      fr: 'Tertiaire',
    },
    'habitação unifamiliar': {
      pt: 'Habitação unifamiliar',
      en: 'Single-family housing',
      fr: 'Maison individuelle',
    },
    desenhos: {
      pt: 'Desenhos',
      en: 'Drawings',
      fr: 'Dessins',
    },
    'Objeto 3D': {
      pt: 'Objeto 3D',
      en: '3D Object',
      fr: 'Objet 3D',
    },
    'edifício público': {
      pt: 'Edifício público',
      en: 'Public building',
      fr: 'Équipement public',
    },
    paisagismo: {
      pt: 'Paisagismo',
      en: 'Landscape',
      fr: 'Paysage',
    },
    'espaço público': {
      pt: 'Espaço público',
      en: 'Public space',
      fr: 'Espace public',
    },
  },
  status: {
    projeto: {
      pt: 'Projeto',
      en: 'Design proposal',
      fr: 'Projet',
    },
    concluído: {
      pt: 'Concluído',
      en: 'Completed',
      fr: 'Achevé',
    },
  },
  location: {
    'são paulo - sp': {
      pt: 'São Paulo — SP',
      en: 'São Paulo, Brazil',
      fr: 'São Paulo, Brésil',
    },
    'uberlândia - mg': {
      pt: 'Uberlândia — MG',
      en: 'Uberlândia, Brazil',
      fr: 'Uberlândia, Brésil',
    },
    'abadiânia - go': {
      pt: 'Abadiânia — GO',
      en: 'Abadiânia, Brazil',
      fr: 'Abadiânia, Brésil',
    },
    'Bienal de Arquitetura de São Paulo': {
      pt: 'Bienal de Arquitetura de São Paulo',
      en: 'São Paulo Architecture Biennale',
      fr: 'Biennale d’architecture de São Paulo',
    },
  },
}

/**
 * Per-slug localized copy & gallery captions for EN and FR (plus optional PT
 * documentLang flags for PDF files written originally in Portuguese).
 */
export const PROJECT_PDF_DOCUMENT_LANG = {
  'estudio-a': { 'pdf-01': 'pt' },
  'ed-solaris': { 'pdf-01': 'pt', 'pdf-02': 'pt' },
  'casa-do-lago': { 'pdf-01': 'pt', 'pdf-02': 'pt', 'pdf-03': 'pt' },
  escola: { 'pdf-01': 'pt', 'pdf-02': 'pt' },
  'escola-lele': { 'pdf-01': 'pt' },
  'biblioteca-aml': { 'pdf-01': 'pt', 'pdf-02': 'pt' },
  matriz: { 'pdf-01': 'en' },
}

export const PROJECTS_TRANSLATIONS = {
  'estudio-a': {
    en: {
      title: 'Estúdio A',
      description: 'Academic project developed for Construction III, expanded with individual interior detailing for the Método Cura course completion.',
      content: 'The program combines two restrooms, an upper lounge area, and an interior garden supporting a generous, daylit workspace. Modeled in SketchUp, rendered in Enscape, and post-processed in Photoshop, the exercise prioritized constructive rigor over exterior appearance. Foundations and structural elements—including retaining walls—were detailed so the studio shell reflects real construction logic. Daylight and drainage were treated as core design drivers, leading to properly sloped shafts and horizontal floor drains that pair abundant natural light for creative work with reliable water runoff.',
      searchKeywords: ['studio', 'construction', 'detailing', 'sketchup', 'enscape', 'axonometric'],
      gallery: {
        'img-01': 'Axonometric drawing',
        'img-02': 'Exterior view',
        'img-03': 'Exterior view 2',
        'pdf-01': 'General overview',
      },
    },
    fr: {
      title: 'Estúdio A',
      description: 'Projet académique conçu dans le cadre du cours Construction III, prolongé par un détail intérieur individuel pour la validation du cursus Método Cura.',
      content: 'Le programme associe deux sanitaires, un espace de détente à l’étage et un jardin intérieur qui accompagnent un atelier vaste et lumineux. Modélisé sur SketchUp, rendu sur Enscape puis retravaillé sur Photoshop, le travail privilégie la rigueur constructive plutôt que la seule composition extérieure. Le détail des fondations et des éléments structurels — notamment les murs de soutènement — vise à concevoir l’enveloppe du studio en accord avec la réalité du chantier. L’ensoleillement et l’évacuation des eaux occupent une place centrale, traduits par des gaines correctement pentées et des caniveaux horizontaux qui concilient lumière naturelle généreuse et efficacité hydraulique.',
      searchKeywords: ['atelier', 'construction', 'détail', 'sketchup', 'enscape', 'axonométrie'],
      gallery: {
        'img-01': 'Vue axonométrique',
        'img-02': 'Vue extérieure',
        'img-03': 'Vue extérieure 2',
        'pdf-01': 'Note générale',
      },
    },
  },
  'shigeru-ban': {
    en: {
      title: 'Log Paper House',
      description: 'Documentation and full-scale assembly of Shigeru Ban’s Log Paper House for the São Paulo Architecture Biennale.',
      content: 'Log Paper House is a temporary shelter built with paper tubes and beer crates, conceived for low-cost, sustainable deployment. I produced the digital model in SketchUp, rendered it in 3ds Max with Arnold, and refined the plates in Photoshop. Following documentation, the files were handed over for the presentation board submitted to an IABSP competition. The structure was erected twice: at the São Paulo Architecture Biennale with technical support, and at FAU-USP solely by the participating students.',
      searchKeywords: ['shigeru ban', 'biennale', 'paper tubes', 'temporary housing', 'assembly', 'fau-usp'],
      gallery: {
        'pdf-01': 'Front elevation 1:20',
        'pdf-02': 'Isometric view 1:20',
        'pdf-03': 'Left elevation 1:20',
        'pdf-04': 'Right elevation 1:20',
        'img-01': 'Isometric night render',
        'img-02': 'Front view render',
        'img-03': 'On-site assembly photograph',
      },
    },
    fr: {
      title: 'Log Paper House',
      description: 'Documentation et montage à l’échelle 1:1 de la Log Paper House de Shigeru Ban à la Biennale d’architecture de São Paulo.',
      content: 'Log Paper House est un abri temporaire réalisé avec des tubes en carton et des caisses à bouteilles, pensé pour un montage durable et économique. La modélisation a été effectuée sur SketchUp, le rendu sur 3ds Max avec Arnold et la post-production sur Photoshop. À l’issue de la phase de documentation, les fichiers ont été transmis pour la mise en page de la planche soumise à un concours de l’IABSP. L’installation a été montée à deux reprises : à la Biennale avec l’appui d’une équipe technique, puis à la FAU-USP uniquement par les étudiants impliqués dans le projet.',
      searchKeywords: ['shigeru ban', 'biennale', 'carton', 'habitat temporaire', 'montage', 'fau-usp'],
      gallery: {
        'pdf-01': 'Élévation frontale 1:20',
        'pdf-02': 'Vue isométrique 1:20',
        'pdf-03': 'Élévation gauche 1:20',
        'pdf-04': 'Élévation droite 1:20',
        'img-01': 'Rendu isométrique nocturne',
        'img-02': 'Rendu frontal',
        'img-03': 'Photographie du montage',
      },
    },
  },
  terracota: {
    en: {
      title: 'Terracotta Interior',
      description: 'Blender architectural visualization study depicting a quiet living room corner.',
      content: 'This study explores a terracotta color palette paired with mashrabiya-inspired lattices and tactile rustic surfaces to craft a warm interior atmosphere. It was one of my first exercises when returning to Blender, revisiting modeling, lighting, and material workflows first learned during technical high school.',
      searchKeywords: ['terracotta', 'interior', 'blender', 'visualization', 'render'],
      gallery: {},
    },
    fr: {
      title: 'Intérieur Terracotta',
      description: 'Étude de visualisation architecturale réalisée sur Blender autour d’un angle de séjour.',
      content: 'Cette scène explore une palette terracotta associée à des moucharabiehs et à des textures minérales brutes pour composer une atmosphère chaleureuse. Ce fut l’un de mes premiers exercices pour reprendre Blender et réactiver les notions de modélisation, d’éclairage et de matériaux acquises durant ma formation technique.',
      searchKeywords: ['terracotta', 'intérieur', 'blender', 'visualisation', 'rendu'],
      gallery: {},
    },
  },
  'projeto-2': {
    en: {
      title: 'Edifício Flamboyant',
      description: 'Mixed-use building in São Paulo combining ground-floor retail with residential units above.',
      content: 'Developed in Design Studio II using Archicad and rendered in D5 Render, this project marked a turning point in my education. Faced with Professor Spadoni’s critical rigor, I recognized the gap between my initial assumptions as a student and the discipline demanded by architecture. Rather than discouraging me, that realization—alongside close guidance from the studio teaching assistant—pushed me deeply into the design process. It was my first serious experience working in Archicad, where every wall and line demanded a clear rationale. Reading Rafael Moneo’s text on arbitrariness in architecture, recommended during the studio, sharpened that inquiry as I sought to translate constructive precision directly into the digital model.',
      searchKeywords: ['mixed-use', 'archicad', 'd5 render', 'santa cecilia', 'housing', 'studio'],
      gallery: {
        'img-01': 'Front facade render',
        'img-02': 'Site plan',
        'img-03': 'Floor plans — Levels 2 and 3',
        'img-04': 'Neighborhood context — Santa Cecília',
      },
    },
    fr: {
      title: 'Edifício Flamboyant',
      description: 'Immeuble mixte situé à São Paulo, associant commerces en rez-de-chaussée et logements aux étages supérieurs.',
      content: 'Développé en atelier de Projet II sur Archicad et rendu avec D5 Render, ce travail a constitué un véritable tournant dans ma formation. Face à l’exigence critique du professeur Spadoni, j’ai mesuré l’écart entre mon regard d’étudiant et la rigueur réelle du projet architectural. Loin de me décourager, cette prise de conscience — accompagnée par le suivi précieux du moniteur d’atelier — m’a amené à m’investir pleinement dans la démarche. Ce fut ma première expérience approfondie sur Archicad, où chaque paroi et chaque trait réclamaient une justification précise. La lecture du texte de Rafael Moneo sur l’arbitraire en architecture a nourri cette recherche, traduite dans le modèle par un niveau de détail exigeant.',
      searchKeywords: ['usage mixte', 'archicad', 'd5 render', 'santa cecilia', 'logement', 'atelier'],
      gallery: {
        'img-01': 'Rendu de façade',
        'img-02': 'Plan de masse',
        'img-03': 'Plans des niveaux 2 et 3',
        'img-04': 'Situation urbaine — Santa Cecília',
      },
    },
  },
  'ed-solaris': {
    en: {
      title: 'Edifício Solaris',
      description: 'Corporate office building crowned with a rooftop restaurant.',
      content: 'Developed in Construction IV, the project investigates fundamental building assembly systems, envelope detailing, roof slope geometry, and stormwater drainage.',
      searchKeywords: ['corporate', 'office', 'construction', 'roof plan', 'drainage'],
      gallery: {
        'pdf-01': 'Building identity mark',
        'pdf-02': 'Roof plan',
      },
    },
    fr: {
      title: 'Edifício Solaris',
      description: 'Immeuble tertiaire couronné par un restaurant en toiture.',
      content: 'Réalisé dans le cadre du cours Construction IV, ce projet explore les principes constructifs fondamentaux, le détail des revêtements, la géométrie des pentes de toiture et l’évacuation des eaux pluviales.',
      searchKeywords: ['tertiaire', 'bureaux', 'construction', 'toiture', 'drainage'],
      gallery: {
        'pdf-01': 'Identité graphique du bâtiment',
        'pdf-02': 'Plan de toiture',
      },
    },
  },
  'casa-do-lago': {
    en: {
      title: 'Casa do Lago',
      description: 'Portfolio study for a lakeside country residence defined by generous glazing and direct dialogue with the surrounding landscape.',
      content: 'Conceived through hand sketches and initially modeled in Rhino to shape the spatial sequence, the project relies on site topography and shoreline geometry extracted geospatially in QGIS. Interior visualizations were produced in 3ds Max with Corona Renderer and finished in Photoshop. Total development timeline: two weeks.',
      searchKeywords: ['house', 'lake', 'residence', 'rhino', 'qgis', '3ds max', 'corona'],
      gallery: {
        'pdf-01': 'Design sketches',
        'img-01': 'Exterior render',
        'img-02': 'Interior render',
        'img-03': 'Conceptual render',
        'pdf-02': 'Floor plans',
        'pdf-03': 'Architectural sections',
      },
    },
    fr: {
      title: 'Casa do Lago',
      description: 'Étude de portfolio pour une maison de campagne en bord de lac, marquée par de larges baies et une ouverture continue sur le paysage.',
      content: 'Esquissé à la main puis modélisé sur Rhino pour définir l’organisation spatiale, le projet s’appuie sur un relevé géospatial du terrain et du lac élaboré dans QGIS. Les vues intérieures ont été calculées sur 3ds Max avec Corona Renderer et finalisées sur Photoshop. Durée de réalisation : deux semaines.',
      searchKeywords: ['maison', 'lac', 'individuelle', 'rhino', 'qgis', '3ds max', 'corona'],
      gallery: {
        'pdf-01': 'Croquis d’étude',
        'img-01': 'Rendu extérieur',
        'img-02': 'Rendu intérieur',
        'img-03': 'Rendu conceptuel',
        'pdf-02': 'Plans du projet',
        'pdf-03': 'Coupes du projet',
      },
    },
  },
  desenhos: {
    en: {
      title: 'Drawings',
      description: 'Selected freehand and digital drawing studies.',
      content: 'A curated set of exploratory studies moving between hand sketching and digital linework, investigating proportion, framing, and graphic expression.',
      searchKeywords: ['drawings', 'sketches', 'illustration', 'hand drawing', 'digital'],
      gallery: {
        'img-01': 'Drawing 01',
        'img-02': 'Drawing 02',
        'img-03': 'Drawing 03',
        'img-04': 'Drawing 04',
      },
    },
    fr: {
      title: 'Dessins',
      description: 'Sélection d’études graphiques, à la main et en dessin numérique.',
      content: 'Un ensemble d’études exploratoires oscillant entre croquis à main levée et tracé numérique, autour de la proportion, du cadrage et de l’expression graphique.',
      searchKeywords: ['dessins', 'croquis', 'illustration', 'tracé', 'numérique'],
      gallery: {
        'img-01': 'Dessin 01',
        'img-02': 'Dessin 02',
        'img-03': 'Dessin 03',
        'img-04': 'Dessin 04',
      },
    },
  },
  'objetos-3d': {
    en: {
      title: '3D Objects',
      description: 'Collection of 3D modeling studies: Red Blue Chair (after Gerrit Rietveld), MB Wassily (after Marcel Breuer), Postal Mail (a finely textured mailbox), Eero Saarinen Womb Chair, and an earphone study.',
      content: 'The Red Blue Chair, MB Wassily, Eero Saarinen Womb Chair, and earphone were modeled in 3ds Max and rendered with Arnold. Postal Mail was built in Blender, rendered in Cycles, and textured in Substance Painter—serving as a return to Blender modeling and motion workflows originally practiced during technical high school.',
      searchKeywords: ['3d objects', 'furniture', 'rietveld', 'breuer', 'saarinen', 'blender', '3ds max', 'arnold', 'substance painter'],
      gallery: {
        'red-blue-chair-cover': 'Red Blue Chair — Render 01',
        'red-blue-chair-02': 'Red Blue Chair — Render 02',
        'mb-wassily-cover': 'MB Wassily — Render 01',
        'mb-wassily-02': 'MB Wassily — Render 02',
        'postal-mail-cover': 'Postal Mail — Render',
        'postal-mail-video': 'Postal Mail — Motion study',
        'eero-saarinen-womb-cover': 'Eero Saarinen Womb — Render 01',
        'eero-saarinen-womb-02': 'Eero Saarinen Womb — Render 02',
        'eero-saarinen-womb-03': 'Eero Saarinen Womb — Render 03',
        'earphone-cover': 'Earphone — Render 01',
        'earphone-02': 'Earphone — Render 02',
      },
    },
    fr: {
      title: 'Objets 3D',
      description: 'Collection d’études de modélisation 3D : Red Blue Chair (d’après Gerrit Rietveld), MB Wassily (d’après Marcel Breuer), Postal Mail (une boîte aux lettres au texturage détaillé), fauteuil Womb d’Eero Saarinen et écouteurs.',
      content: 'La Red Blue Chair, le fauteuil MB Wassily, le fauteuil Womb d’Eero Saarinen et les écouteurs ont été modélisés sur 3ds Max et rendus avec Arnold. Postal Mail a été réalisé sur Blender, rendu dans Cycles et texturé sous Substance Painter — un exercice pensé pour renouer avec Blender et les séquences animées pratiquées durant ma formation technique.',
      searchKeywords: ['objets 3d', 'mobilier', 'rietveld', 'breuer', 'saarinen', 'blender', '3ds max', 'arnold', 'substance painter'],
      gallery: {
        'red-blue-chair-cover': 'Red Blue Chair — Rendu 01',
        'red-blue-chair-02': 'Red Blue Chair — Rendu 02',
        'mb-wassily-cover': 'MB Wassily — Rendu 01',
        'mb-wassily-02': 'MB Wassily — Rendu 02',
        'postal-mail-cover': 'Postal Mail — Rendu',
        'postal-mail-video': 'Postal Mail — Séquence animée',
        'eero-saarinen-womb-cover': 'Eero Saarinen Womb — Rendu 01',
        'eero-saarinen-womb-02': 'Eero Saarinen Womb — Rendu 02',
        'eero-saarinen-womb-03': 'Eero Saarinen Womb — Rendu 03',
        'earphone-cover': 'Écouteurs — Rendu 01',
        'earphone-02': 'Écouteurs — Rendu 02',
      },
    },
  },
  escola: {
    en: {
      title: 'Public School',
      description: 'Academic project developed for AUP0193 — Elective / Design Studio IV.',
      content: 'The process spanned territorial research, BIM modeling, rendering, and presentation board layout. At the outset, we examined FNDE and FDE standard school guidelines to understand the spatial and technical benchmarks governing public schools in São Paulo. Despite a compressed schedule for a complex educational program, the studio was a demanding and rewarding immersion in Revit, where nearly the entire project was developed before post-production in Photoshop.',
      searchKeywords: ['school', 'public building', 'education', 'revit', 'bim', 'fnde', 'fde'],
      gallery: {
        'pdf-01': 'Territorial reading',
        'pdf-02': 'Final submission',
      },
    },
    fr: {
      title: 'École publique',
      description: 'Projet académique réalisé dans le cadre du cours AUP0193 — Option / Atelier de Projet IV.',
      content: 'La démarche a couvert l’analyse territoriale, la modélisation BIM, le rendu et la mise en page des planches de synthèse. Nous avons d’abord étudié les référentiels types du FNDE et de la FDE afin de comprendre les critères spatiaux et techniques des écoles publiques à São Paulo. Malgré un calendrier resserré pour un programme complexe, ce studio a constitué une expérience formatrice exigeante, conduite presque intégralement sur Revit puis finalisée sur Photoshop.',
      searchKeywords: ['école', 'équipement public', 'revit', 'bim', 'fnde', 'fde'],
      gallery: {
        'pdf-01': 'Lecture du territoire',
        'pdf-02': 'Rendu final',
      },
    },
  },
  'escola-lele': {
    en: {
      title: 'Rural Transitional School',
      description: 'Constructive research and tectonic documentation developed for the Architecture and Industry course.',
      content: 'The study covered archival research, 3D modeling, rendering, and A2 summary board design. Our objective was to document João Filgueiras Lima’s (Lelé) rural prefabricated school with constructive fidelity, breaking down each tectonic component and building a physical model of a selected structural element—specifically a complex-profile beam—alongside a 1:1 digital model. The workflow spanned SketchUp, LayOut, D5 Render, Enscape, Illustrator, Photoshop, and InDesign.',
      searchKeywords: ['lele', 'prefabrication', 'industrialized architecture', 'axonometric', 'beam', 'tectonics'],
      gallery: {
        'pdf-01': 'A2 synthesis board',
        'img-01': 'Exterior render',
        'img-02': 'Stylized exterior render',
        'img-03': 'Interior render',
      },
    },
    fr: {
      title: 'École rurale transitoire',
      description: 'Recherche constructive et documentation tectonique réalisées pour le cours Architecture et Industrie.',
      content: 'Ce travail associe recherche documentaire, modélisation 3D, rendu et mise en page d’une planche A2 de synthèse. Il s’agissait de documenter avec rigueur constructive l’école rurale préfabriquée de João Filgueiras Lima (Lelé), en analysant chaque composant et en réalisant une maquette physique d’un élément porteur choisi — une poutre au profil complexe — complétée par un modèle numérique à l’échelle 1:1. Le processus a mobilisé SketchUp, LayOut, D5 Render, Enscape, Illustrator, Photoshop et InDesign.',
      searchKeywords: ['lele', 'préfabrication', 'architecture industrialisée', 'axonométrie', 'poutre', 'tectonique'],
      gallery: {
        'pdf-01': 'Planche de synthèse A2',
        'img-01': 'Rendu extérieur',
        'img-02': 'Rendu extérieur stylisé',
        'img-03': 'Rendu intérieur',
      },
    },
  },
  'biblioteca-aml': {
    en: {
      title: 'Alceu Amoroso Lima Library',
      description: 'Environmental performance and thermal simulation study developed for Environmental Comfort IV.',
      content: 'This study explored computational thermal analysis using Ladybug and Honeybee plugins for Rhinoceros. The building geometry was reconstructed in SketchUp from publicly available floor plans and verified with on-site field measurements, evaluating facade solar exposure before and after a shading brise-soleil intervention.',
      searchKeywords: ['library', 'thermal analysis', 'ladybug', 'honeybee', 'rhinoceros', 'solar radiation', 'environmental comfort'],
      gallery: {
        'pdf-01': 'Thermal analysis — Before shading intervention',
        'pdf-02': 'Thermal analysis — After shading intervention',
        'img-01': 'General architectural drawing',
        'img-02': '3D model — Before brise-soleil intervention',
        'img-03': '3D model — After brise-soleil intervention',
        'img-04': '3D section — Before brise-soleil intervention',
        'img-05': '3D section — After brise-soleil intervention',
        'img-06': 'Annual solar radiation study',
        'img-07': 'Annual solar radiation study — Angle 2',
      },
    },
    fr: {
      title: 'Bibliothèque Alceu Amoroso Lima',
      description: 'Étude de confort environnemental et de simulation thermique réalisée pour le cours Confort IV.',
      content: 'Cette recherche propose une approche computationnelle de l’analyse thermique à l’aide des extensions Ladybug et Honeybee pour Rhinoceros. Le bâtiment a été reconstitué sur SketchUp à partir de plans publics vérifiés par des relevés in situ, afin de comparer l’ensoleillement et le comportement thermique avant et après l’installation de brise-soleil.',
      searchKeywords: ['bibliothèque', 'analyse thermique', 'ladybug', 'honeybee', 'rhinoceros', 'ensoleillement', 'confort environnemental'],
      gallery: {
        'pdf-01': 'Analyse thermique — Avant l’intervention par brise-soleil',
        'pdf-02': 'Analyse thermique — Après l’intervention par brise-soleil',
        'img-01': 'Dessin général',
        'img-02': 'Modèle 3D — Avant l’intervention par brise-soleil',
        'img-03': 'Modèle 3D — Après l’intervention par brise-soleil',
        'img-04': 'Coupe 3D — Avant l’intervention par brise-soleil',
        'img-05': 'Coupe 3D — Après l’intervention par brise-soleil',
        'img-06': 'Étude d’ensoleillement annuel',
        'img-07': 'Étude d’ensoleillement annuel — Angle 2',
      },
    },
  },
  'projeto-da-paisagem': {
    en: {
      title: 'Landscape Design',
      description: 'Urban landscape proposal developed for Urban Planning and Landscape Design.',
      content: 'My contribution focused on plans, sections, and TensoGen—a Python script for Grasshopper that generates tensile membrane structures tailored to the park. The main section was drafted in CAD from terrain profiles derived from LiDAR data and post-processed in Photoshop. Alongside the tensile canopies, the proposal consolidates existing desire paths and introduces reflecting pools and concrete slides as playful topographic alternatives to conventional ramps.',
      searchKeywords: ['landscape', 'urban planning', 'tensogen', 'grasshopper', 'python', 'lidar', 'tensile structures', 'computational design'],
      gallery: {
        'img-01': 'Proposal plan',
        'img-02': 'Proposal section',
        'img-03': 'TensoGen — Grasshopper script',
        'img-04': 'TensoGen — Generated output',
      },
    },
    fr: {
      title: 'Projet de paysage',
      description: 'Proposition d’aménagement paysager conçue pour le cours d’Urbanisme et Projet de Paysage.',
      content: 'Ma contribution s’est concentrée sur les plans, les coupes et sur TensoGen, un script Python pour Grasshopper générant des structures tendues adaptées au parc. La coupe principale a été tracée en CAO à partir d’un profil topographique issu de données LiDAR, puis retravaillée sur Photoshop. Outre les voiles tendus, le projet consolide les lignes de désir existantes et intègre des miroirs d’eau ainsi que des toboggans en béton comme alternative ludique aux rampes.',
      searchKeywords: ['paysage', 'urbanisme', 'tensogen', 'grasshopper', 'python', 'lidar', 'structures tendues', 'conception computationnelle'],
      gallery: {
        'img-01': 'Plan de la proposition',
        'img-02': 'Coupe de la proposition',
        'img-03': 'TensoGen — Script Grasshopper',
        'img-04': 'TensoGen — Résultat généré',
      },
    },
  },
  matriz: {
    en: {
      title: 'Matriz',
      description: 'Proposal for Terra Viva Competitions reinterpreting the kiosk at Praça Roosevelt as an open, expandable climatic infrastructure.',
      content: 'Conceived for Terra Viva Competitions with São Paulo’s Praça Roosevelt as its site, the proposal addresses a recurring condition in contemporary cities: heavily mineralized public squares where concrete dominance and scarce vegetation intensify thermal discomfort. Despite these climatic constraints, the square is animated daily by residents, students, artists, performers, passersby, and public workers—a coexistence that turns environmental comfort into a catalyst for civic life. Matriz reframes the kiosk as an open infrastructure operating at the intersection of social use and microclimate. The program integrates a café and service counter, rainwater harvesting and storage, a retractable theater stage, a cooling water zone—whose removable roof membrane transforms into a ground-level shallow pool—and a small gardening shed serving community beds across the square. Built from modular timber frames with translucent polycarbonate panels, a detachable textile awning, tensioned retractable rigging, and movable crate platforms, the volume expands beyond its footprint into a pavilion where floor and canopy actively choreograph urban encounters across hours and seasons.',
      searchKeywords: ['competition', 'terra viva', 'praca roosevelt', 'kiosk', 'pavilion', 'public space', 'modular', 'timber', '117286_1'],
      gallery: {
        'img-01': 'Conceptual perspective — Compact module',
        'img-02': 'Urban insertion — Praça Roosevelt & Historic Triangle',
        'img-03': 'Site plan — Praça Roosevelt',
        'img-04': 'Floor plans — Expanded and compact configurations',
        'img-05': 'Cross sections',
        'img-06': 'Exploded axonometric — Constructive system',
        'img-07': 'Axonometric — Compact configuration',
        'img-08': 'Axonometric — Expanded configuration',
        'pdf-01': 'Complete competition board — Terra Viva (117286_1)',
      },
    },
    fr: {
      title: 'Matriz',
      description: 'Proposition pour Terra Viva Competitions réinterprétant le kiosque de la Praça Roosevelt comme une infrastructure ouverte, extensible et climatique.',
      content: 'Conçu pour Terra Viva Competitions sur le site de la Praça Roosevelt à São Paulo, le projet répond à une situation récurrente des métropoles contemporaines : des places publiques fortement minéralisées où la prédominance du béton et la rareté végétale accentuent l’inconfort thermique. Malgré ces contraintes climatiques, la place est investie chaque jour par des habitants, étudiants, artistes, comédiens, passants et agents publics — une coexistence qui fait du confort environnemental un levier de vie collective. Matriz réinterprète le kiosque comme une infrastructure ouverte, à la croisée des usages sociaux et des enjeux climatiques. Le programme articule un café-comptoir, un dispositif de récupération et de stockage des eaux pluviales, une scène de théâtre rétractable, une aire de rafraîchissement — dont la toile de toiture amovible se déploie au sol en bassin peu profond — ainsi qu’un abri de jardinage dédié aux potagers communautaires de la place. Structuré par des modules en bois, des panneaux translucides en polycarbonate, un auvent textile détachable, une ossature rétractable haubanée et des plateformes à caissons mobiles, le volume s’étend au-delà de son emprise initiale en un pavillon où sol et couverture orchestrent les usages au fil des heures et des saisons.',
      searchKeywords: ['concours', 'terra viva', 'praca roosevelt', 'kiosque', 'pavillon', 'espace public', 'modulaire', 'bois', '117286_1'],
      gallery: {
        'img-01': 'Perspective conceptuelle — Module compact',
        'img-02': 'Insertion urbaine — Praça Roosevelt et Triangle historique',
        'img-03': 'Plan de masse — Praça Roosevelt',
        'img-04': 'Plans — Configurations déployée et compacte',
        'img-05': 'Coupes transversales',
        'img-06': 'Axonométrie éclatée — Système constructif',
        'img-07': 'Axonométrie — Configuration compacte',
        'img-08': 'Axonométrie — Configuration déployée',
        'pdf-01': 'Planche complète — Concours Terra Viva (117286_1)',
      },
    },
  },
}
