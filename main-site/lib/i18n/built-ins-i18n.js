export const BUILT_INS_TRANSLATIONS = {
  akg: {
    en: {
      platform: 'Web · Cross-platform',
      category: 'Architecture, BIM & computational geometry',
      status: 'In production',
      architecture: 'Local in-browser processing',
      description:
        'AKG (Architecture, Knowledge & Geometry) is the generalist toolkit for architecture in the browser. The platform integrates spatial visualization, BIM/IFC semantics, and computational geometry in a single local-first workspace, unifying CAD, BIM, and 3D mesh models—from precision measurement with spatial snapping to digital fabrication and technical documentation.',
      context:
        'Originating from academic research at FAU-USP on the dismountable scale model of Casa Gerassi (GeoGen specialty), the system evolved into an interoperable multi-format, cross-device platform organized across three dimensions: Architecture (AKG Viewer), Knowledge (AKG BIM), and Geometry (GeoGen).',
      heroImage: {
        alt: 'AKG (Architecture, Knowledge & Geometry) home screen featuring an exploded axonometric view of a dismountable pavilion',
        caption: 'AKG home screen · Dismountable pavilion in exploded view',
      },
      triad: {
        '01': {
          title: 'Architecture',
          module: 'AKG Viewer',
          summary:
            'Spatial context, coordinated views, sections, and technical communication within a single continuous interface.',
        },
        '02': {
          title: 'Knowledge',
          module: 'AKG BIM',
          summary:
            'IFC semantics, native properties, spatial relationships, explicit provenance, and traceable quantity takeoffs.',
        },
        '03': {
          title: 'Geometry',
          module: 'GeoGen',
          summary:
            'Window and Crossing CAD selection, spatial snapping, precision measurements, and digital fabrication workflows.',
        },
      },
      gallery: {
        knolling: {
          module: 'GeoGen · Digital fabrication',
          title: 'Knolling',
          summary:
            'Automated planar layout across XY, XZ, and YZ planes in five arrangement modes, featuring technical callouts, position locking, and direct return to the assembled pose.',
        },
        catalogo: {
          module: 'GeoGen · Constructive inventory',
          title: 'Component catalog',
          summary:
            'Synchronized parts list with cached axonometric thumbnails, type identification, revision filtering, and printable A4/A3 specification sheets.',
        },
        'vista-explodida': {
          module: 'GeoGen · Tectonic reading',
          title: 'Exploded view',
          summary:
            'Parametric explosion across radial, axial, directional, and hierarchical modes, with granularity controls, batch reference lines, and envelope recalculation.',
        },
        'sequencia-montagem': {
          module: 'GeoGen · Construction sequence',
          title: 'Assembly sequence',
          summary:
            'Interactive timeline for reading and editing construction stages, highlighting installed components while showing upcoming pieces in ghosted transparency.',
        },
        'cortes-medicoes': {
          module: 'AKG Viewer · Geometric precision',
          title: 'Sections & measurements',
          summary:
            'Simultaneous section planes on X, Y, and Z axes with section caps and an OSNAP precision bar anchored to endpoints, midpoints, vertices, edges, and faces.',
        },
        'comparacao-revisoes': {
          module: 'AKG BIM · Revision control',
          title: 'Revision comparison',
          summary:
            'Side-by-side or overlaid analysis between prototypes in resting pose, with alignment controls, manual correspondence, and automated change classification.',
        },
        quantitativos: {
          module: 'AKG BIM · Traceable metrics',
          title: 'Quantity takeoff',
          summary:
            'Extraction of instances, authored types, unique geometries, volume coverage, and subtotals per revision with local CSV, JSON, and PNG export.',
        },
        'documentacao-tecnica': {
          module: 'Documentation · Part sheet',
          title: 'Technical documentation',
          summary:
            'Automated generation of individual component sheets with axonometric, front, top, and left orthographic views, authored dimensions, quantities, and fabrication data.',
        },
      },
    },
    fr: {
      platform: 'Web · Multiplateforme',
      category: 'Architecture, BIM et géométrie computationnelle',
      status: 'En production',
      architecture: 'Traitement local dans le navigateur',
      description:
        'AKG (Architecture, Knowledge & Geometry) est la boîte à outils généraliste pour l’architecture dans le navigateur. La plateforme réunit visualisation spatiale, sémantique BIM/IFC et géométrie computationnelle dans un environnement local-first unique, articulant modèles CAO, BIM et maillages 3D — de la mesure de précision avec accrochage spatial jusqu’à la fabrication numérique et la documentation technique.',
      context:
        'Issu d’une recherche académique à la FAU-USP autour de la maquette démontable de la Casa Gerassi (spécialité GeoGen), le système a évolué vers une plateforme interopérable multi-format et multi-appareil, organisée en trois dimensions : Architecture (AKG Viewer), Knowledge (AKG BIM) et Geometry (GeoGen).',
      heroImage: {
        alt: 'Page d’accueil d’AKG (Architecture, Knowledge & Geometry) présentant la vue axonométrique éclatée d’un pavillon démontable',
        caption: 'Page d’accueil d’AKG · Pavillon démontable en vue éclatée',
      },
      triad: {
        '01': {
          title: 'Architecture',
          module: 'AKG Viewer',
          summary:
            'Contexte spatial, vues coordonnées, coupes et communication technique au sein d’une interface continue.',
        },
        '02': {
          title: 'Knowledge',
          module: 'AKG BIM',
          summary:
            'Sémantique IFC, propriétés natives, relations spatiales, provenance explicite et métrés traçables.',
        },
        '03': {
          title: 'Geometry',
          module: 'GeoGen',
          summary:
            'Sélection CAO Fenêtre et Capture, accrochage spatial, mesures de précision et flux de fabrication numérique.',
        },
      },
      gallery: {
        knolling: {
          module: 'GeoGen · Fabrication numérique',
          title: 'Knolling',
          summary:
            'Mise à plat automatique selon les plans XY, XZ et YZ en cinq modes d’organisation, avec repères techniques, verrouillage des positions et retour direct à l’état assemblé.',
        },
        catalogo: {
          module: 'GeoGen · Inventaire constructif',
          title: 'Catalogue de composants',
          summary:
            'Liste synchronisée de pièces avec vignettes axonométriques en cache, identification des types, filtres par révision et fiches techniques imprimables aux formats A4 et A3.',
        },
        'vista-explodida': {
          module: 'GeoGen · Lecture tectonique',
          title: 'Vue éclatée',
          summary:
            'Éclatement paramétrique selon les modes radial, axial, directionnel et hiérarchique, avec réglage de granularité, lignes de rappel en lot et recalcul d’enveloppe.',
        },
        'sequencia-montagem': {
          module: 'GeoGen · Séquence constructive',
          title: 'Séquence de montage',
          summary:
            'Chronologie interactive pour lire et éditer les étapes constructives, distinguant les pièces déjà posées et affichant les éléments suivants en transparence.',
        },
        'cortes-medicoes': {
          module: 'AKG Viewer · Rigueur géométrique',
          title: 'Coupes et mesures',
          summary:
            'Plans de coupe simultanés sur les axes X, Y et Z avec remplissage de section et barre de précision OSNAP ancrée aux extrémités, milieux, sommets, arêtes et faces.',
        },
        'comparacao-revisoes': {
          module: 'AKG BIM · Suivi des révisions',
          title: 'Comparaison de révisions',
          summary:
            'Analyse côte à côte ou superposée entre prototypes au repos, avec alignement, mise en correspondance manuelle et classification automatique des évolutions.',
        },
        quantitativos: {
          module: 'AKG BIM · Métriques traçables',
          title: 'Métrés et quantitatifs',
          summary:
            'Extraction des occurrences, types définis, géométries uniques, couverture volumique et sous-totaux par révision avec export local en CSV, JSON et PNG.',
        },
        'documentacao-tecnica': {
          module: 'Documentation · Fiche de pièce',
          title: 'Documentation technique',
          summary:
            'Génération automatique de fiches individuelles combinant vues axonométrique, frontale, supérieure et gauche, cotes définies, grandeurs et données de fabrication.',
        },
      },
    },
  },
}
