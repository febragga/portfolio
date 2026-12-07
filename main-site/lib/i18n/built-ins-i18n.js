export const BUILT_INS_TRANSLATIONS = {
  akg: {
    en: {
      platform: 'Web · Cross-platform',
      category: 'Architecture, BIM & computational geometry',
      status: 'In production',
      architecture: 'Local in-browser processing',
      conceptHeading:
        'Spatial visualization, BIM semantics, and computational geometry in the browser.',
      description:
        'AKG (Architecture, Knowledge & Geometry) is the generalist toolkit for architecture in the browser. The platform integrates spatial visualization, BIM/IFC semantics, and computational geometry in a single local-first workspace, unifying CAD, BIM, and 3D mesh models—from precision measurement with spatial snapping to digital fabrication and technical documentation.',
      context:
        'Originating from academic research at FAU-USP on the dismountable scale model of Casa Gerassi (GeoGen specialty), the system evolved into an interoperable multi-format, cross-device platform organized across three dimensions: Architecture (AKG Viewer), Knowledge (AKG BIM), and Geometry (GeoGen).',
      technicalNote:
        'Built with fully local in-browser processing, the system reads GLB/glTF models (with or without CAD manifests), Rhino 3DM, OpenBIM IFC (IFC2x3 and IFC4), SketchUp SKP, and portable .akg packages, keeping files private and preserving millimeter precision on any device.',
      spotlight: {
        eyebrowLabel: 'Digital fabrication',
        sectionLabel: 'Fabrication',
        title: 'Knolling & Component catalog',
        showcaseText:
          'From automated planar layouts to part cataloging with axonometric thumbnails and specification sheets, the workflow bridges the digital model with cutting, printing, and assembly benches.',
        detailText:
          'Planar organization and systematic documentation for part verification, cutting preparation, and dismountable model assembly.',
      },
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
      conceptHeading:
        'Visualisation spatiale, sémantique BIM et géométrie computationnelle dans le navigateur.',
      description:
        'AKG (Architecture, Knowledge & Geometry) est la boîte à outils généraliste pour l’architecture dans le navigateur. La plateforme réunit visualisation spatiale, sémantique BIM/IFC et géométrie computationnelle dans un environnement local-first unique, articulant modèles CAO, BIM et maillages 3D — de la mesure de précision avec accrochage spatial jusqu’à la fabrication numérique et la documentation technique.',
      context:
        'Issu d’une recherche académique à la FAU-USP autour de la maquette démontable de la Casa Gerassi (spécialité GeoGen), le système a évolué vers une plateforme interopérable multi-format et multi-appareil, organisée en trois dimensions : Architecture (AKG Viewer), Knowledge (AKG BIM) et Geometry (GeoGen).',
      technicalNote:
        'Conçu avec un traitement entièrement local dans le navigateur, le système lit les modèles GLB/glTF (avec ou sans manifeste CAO), Rhino 3DM, OpenBIM IFC (IFC2x3 et IFC4), SketchUp SKP et les paquets portables .akg, préservant la confidentialité des fichiers et la précision métrique au millimètre sur tout appareil.',
      spotlight: {
        eyebrowLabel: 'Fabrication numérique',
        sectionLabel: 'Fabrication',
        title: 'Knolling & Catalogue de composants',
        showcaseText:
          'De la mise à plat automatisée à l’inventaire des pièces avec vignettes axonométriques et fiches techniques, le flux relie le modèle numérique à l’établi de découpe, d’impression et d’assemblage.',
        detailText:
          'Organisation planaire et documentation systématique pour le contrôle des pièces, la préparation de découpe et le montage de maquettes démontables.',
      },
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
  aks: {
    en: {
      platform: 'Web · Cross-platform',
      category: 'Structural engineering, OpenBIM IFC & analytical preparation',
      status: 'Initial release · v0.1.0',
      architecture: 'Local Web Worker + web-ifc WASM processing',
      tagline: 'Structural OpenBIM inspection and analytical preparation for IFC.',
      motto: 'Physical precision. Analytical clarity.',
      conceptHeading:
        'Local-first structural inspection and analytical inventory for OpenBIM IFC.',
      description:
        'AKS (Architecture, Knowledge & Structures) is a local-first web application dedicated to structural OpenBIM IFC inspection and analytical preparation. In its initial release (v0.1.0 Foundation), it parses IFC2x3, IFC4, and experimental IFC4.3 files directly in the browser—preserving properties, sections, materials, relationships, and analytical inventory with zero remote uploads and zero fabricated structural results.',
      context:
        'Developed as the structural counterpart to AKG within the AK Ecosystem—with an emblem parametrically derived from the external negative space of AKG’s Triadic Section to interlock into an exact 1:1 square—AKS structures engineering workflows across three fundamental representations: Physical Model (active in v0.1.0), Analytical Model (inventory in v0.1.0, topological derivation in v0.2), and Results Model (reserved contract for solver execution in v0.3+).',
      technicalNote:
        'Running 100% locally in the browser through a Web Worker and web-ifc WebAssembly, the workspace grounds every inspection strictly in declared IFC evidence: LoadBearing flags, materials, IfcProfileDef sections, quantities, explicit provenance, and IfcStructural* entities, alongside SI linear unit checks, GlobalId integrity diagnostics, and a preserved BVH/proximity core for future V0.2 topological validation—with no solver execution or simulated results in v0.1.0.',
      heroImage: {
        alt: 'AKS (Architecture, Knowledge & Structures v0.1.0) home screen displaying the Triadic Structural Complement diagram and three fundamental representations',
        caption: 'AKS v0.1.0 home screen · AK Ecosystem and three fundamental representations',
      },
      spotlight: {
        eyebrowLabel: 'Structural foundation',
        sectionLabel: 'Structural',
        title: 'Structural Information & Analytical Inventory',
        showcaseText:
          'In this initial release (v0.1.0), AKS rigorously separates declared physical structural properties in IFC from declared IfcStructural* analytical entities, preparing models for topological validation and future solver execution without fabricating results.',
        detailText:
          'Declared structural property auditing and transparent inventory of IfcStructural* entities as a rigorous foundation for the structural pipeline.',
      },
      triad: {
        '01': {
          title: 'Physical Model',
          module: 'Active in v0.1.0',
          summary:
            'Faithful 3D inspection of columns, beams, slabs, walls, footings, and IFC assemblies with section planes, OSNAP precision measurement, orientation cube, and semantic queries.',
        },
        '02': {
          title: 'Analytical Model',
          module: 'Inventory in v0.1.0',
          summary:
            'Inventories IfcStructural* members, connections, supports, actions, and load cases declared in the file, distinguishing pure physical models from partial analytical data. Topological derivation begins in v0.2.',
        },
        '03': {
          title: 'Results Model',
          module: 'Roadmap v0.3+',
          summary:
            'Reserved architecture for reactions, displacements, deformed shapes, and internal force diagrams (N, V, M, T). No solver runs and no simulated results are displayed in v0.1.0.',
        },
      },
      gallery: {
        'modelo-fisico': {
          module: 'Physical Model · 3D Workspace',
          title: 'Physical Model',
          summary:
            'Spatial inspection of the synthetic IFC4 structural frame with storey, class, and component hierarchy trees, OSNAP precision bar, orientation cube, section planes, and contextual inspector.',
        },
        'informacoes-estruturais': {
          module: 'Structural Knowledge · IFC Evidence',
          title: 'Structural Information',
          summary:
            'Structural explorer grounded strictly in declared evidence—LoadBearing status, materials, IfcProfileDef sections (such as IPE-300), quantities, and Property Set provenance with CSV and JSON export.',
        },
        'inventario-analitico': {
          module: 'Analytical Data · IfcStructural* Schema',
          title: 'Analytical Inventory',
          summary:
            'Full breakdown of declared IfcStructuralAnalysisModel entities, members, connections, boundary conditions, actions, loads, and load cases with STEP IDs, JSON export, and explicit non-validation disclaimer.',
        },
        'diagnostico-geometrico': {
          module: 'Physical Model · Integrity',
          title: 'Geometry Diagnostics',
          summary:
            'Audits IFC schema, SI linear units, STEP line count, rendered products, failed meshes, metric bounds, and duplicate or invalid GlobalIds while preserving the BVH/proximity core for V0.2.',
        },
        'conhecimento-ifc': {
          module: 'IFC Knowledge · Queries',
          title: 'IFC Knowledge',
          summary:
            'Compound semantic queries with condition groups, interactive BIM data table, and thematic colorization by IFC class, storey, type, or material directly over the structural model.',
        },
      },
    },
    fr: {
      platform: 'Web · Multiplateforme',
      category: 'Ingénierie structurelle, OpenBIM IFC et préparation analytique',
      status: 'Version initiale · v0.1.0',
      architecture: 'Traitement local via Web Worker + web-ifc WASM',
      tagline: 'Inspection structurelle et préparation analytique pour OpenBIM IFC.',
      motto: 'Physical precision. Analytical clarity.',
      conceptHeading:
        'Inspection structurelle local-first et inventaire analytique pour OpenBIM IFC.',
      description:
        'AKS (Architecture, Knowledge & Structures) est une application web local-first dédiée à l’inspection structurelle et à la préparation analytique de modèles OpenBIM IFC. Dans sa version initiale (v0.1.0 Foundation), elle interprète les fichiers IFC2x3, IFC4 et IFC4.3 (expérimental) directement dans le navigateur — préservant propriétés, profils, matériaux, relations et inventaire analytique sans envoi vers des serveurs externes et sans fabriquer de résultats structurels.',
      context:
        'Développé comme pendant structurel d’AKG au sein de l’écosystème AK — avec un symbole issu de l’espace négatif externe de la Section Triadique d’AKG formant un carré exact 1:1 —, AKS organise le flux d’ingénierie en trois représentations fondamentales : Modèle Physique (actif en v0.1.0), Modèle Analytique (inventaire en v0.1.0, dérivation topologique en v0.2) et Modèle de Résultats (contrat réservé au solveur en v0.3+).',
      technicalNote:
        'Exécuté intégralement dans le navigateur via Web Worker et web-ifc WebAssembly, l’espace de travail s’appuie strictement sur les preuves déclarées dans le fichier IFC : attributs LoadBearing, matériaux, profils IfcProfileDef, quantités, provenance explicite et entités IfcStructural*, complétés par des diagnostics d’unités SI, d’intégrité des GlobalIds et d’un noyau BVH/proximité préservé pour la validation topologique V0.2 — sans exécution de solveur ni résultats simulés en v0.1.0.',
      heroImage: {
        alt: 'Page d’accueil d’AKS (Architecture, Knowledge & Structures v0.1.0) présentant le diagramme du complément structurel triadique et les trois représentations fondamentales',
        caption: 'Page d’accueil d’AKS v0.1.0 · Écosystème AK et trois représentations fondamentales',
      },
      spotlight: {
        eyebrowLabel: 'Fondation structurelle',
        sectionLabel: 'Structurel',
        title: 'Informations Structurelles & Inventaire Analytique',
        showcaseText:
          'Dans cette version initiale (v0.1.0), AKS sépare rigoureusement les propriétés structurelles physiques déclarées dans l’IFC des entités analytiques IfcStructural*, préparant les modèles à la validation topologique et au calcul futur sans fabriquer de résultats.',
        detailText:
          'Audit des propriétés structurelles déclarées et inventaire transparent des entités IfcStructural* comme base rigoureuse du pipeline structurel.',
      },
      triad: {
        '01': {
          title: 'Modèle Physique',
          module: 'Actif en v0.1.0',
          summary:
            'Visualisation 3D fidèle des poteaux, poutres, dalles, voiles, fondations et assemblages IFC avec coupes, mesures de précision OSNAP, cube d’orientation et requêtes sémantiques.',
        },
        '02': {
          title: 'Modèle Analytique',
          module: 'Inventaire en v0.1.0',
          summary:
            'Inventorie les entités IfcStructural*, connexions, appuis, actions et cas de charge déclarés dans le fichier, distinguant modèles physiques purs et données analytiques partielles. Dérivation topologique prévue en v0.2.',
        },
        '03': {
          title: 'Modèle de Résultats',
          module: 'Roadmap v0.3+',
          summary:
            'Architecture réservée aux réactions, déplacements, déformées et diagrammes d’efforts internes (N, V, M, T). Aucun solveur n’est exécuté et aucun résultat fictif n’est affiché en v0.1.0.',
        },
      },
      gallery: {
        'modelo-fisico': {
          module: 'Modèle Physique · Espace 3D',
          title: 'Modèle Physique',
          summary:
            'Inspection spatiale du portique structurel synthétique IFC4 avec arborescence par niveaux, classes et composants, barre de précision OSNAP, cube d’orientation, plans de coupe et inspecteur contextuel.',
        },
        'informacoes-estruturais': {
          module: 'Connaissance Structurelle · Preuve IFC',
          title: 'Informations Structurelles',
          summary:
            'Explorateur structurel strictement fondé sur les données déclarées — statut LoadBearing, matériaux, profils IfcProfileDef (tel que IPE-300), quantités et provenance des Property Sets avec export CSV et JSON.',
        },
        'inventario-analitico': {
          module: 'Données Analytiques · Schéma IfcStructural*',
          title: 'Inventaire Analytique',
          summary:
            'Recensement complet des entités IfcStructuralAnalysisModel, membres, connexions, conditions aux limites, actions, charges et cas de charge avec identifiants STEP, export JSON et avertissement explicite de non-validation.',
        },
        'diagnostico-geometrico': {
          module: 'Modèle Physique · Intégrité',
          title: 'Diagnostic Géométrique',
          summary:
            'Vérification du schéma IFC, des unités linéaires SI, du nombre de lignes STEP, des produits rendus, des défauts de maillage, de l’enveloppe métrique et des GlobalIds tout en préservant le noyau BVH pour la v0.2.',
        },
        'conhecimento-ifc': {
          module: 'Connaissance IFC · Requêtes',
          title: 'Connaissance IFC',
          summary:
            'Requêtes sémantiques composées par groupes de conditions, tableau BIM interactif et colorisation thématique par classe IFC, niveau, type ou matériau directement sur le modèle structurel.',
        },
      },
    },
  },
}
