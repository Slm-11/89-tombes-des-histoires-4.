# Objectif
Crée un site web interactif en français (avec bascule EN) nommé « Cerdon – Les tombes qui racontent » : un mémorial numérique du cimetière militaire de Cerdon (Ain) présentant 89 tombes de résistants de différentes nationalités. Le rendu doit reproduire fidèlement la direction artistique des deux maquettes jointes (dossier /design).

# Stack
- Vite + React + TypeScript
- Tailwind CSS + Framer Motion (animations)
- Leaflet ou MapLibre pour les cartes
- React Router, react-i18next (FR par défaut, EN)
- Données en JSON local (/src/data), sans backend
- Responsive (desktop prioritaire, mobile adapté), accessible (WCAG AA, navigation clavier, alt sur les images)

# Direction artistique
- Thème sombre bleu nuit (#0f1b2d) avec panneaux « papier ancien » (#f1e6d0) aux bords déchirés (SVG mask / clip-path)
- Titres en police manuscrite (ex. Caveat / Kalam), texte en serif lisible (ex. Lora)
- Accents : rouge (#b3202e) pour l'onglet actif et les épingles espagnoles, pastilles de couleur par nationalité
- Photos d'archives en sépia dans des cadres « polaroïd » légèrement inclinés avec ruban adhésif
- Citations en bandeau « coup de pinceau » noir
- Illustrations en arrière-plan : paysage du Bugey au coucher du soleil, forêt en silhouette
- Header avec logo (feuille), baseline « Les tombes qui racontent », menu : Accueil, Le cimetière, Les histoires, La mémoire, Ressources, recherche, drapeaux FR/EN

# Page 1 – « Le cimetière » (/cimetiere)
Layout 3 colonnes sous un bandeau hero :
1. Colonne gauche : filtre par nationalité (Tous, Français, Espagnols, Italiens, Polonais, Russes, Afrique du Nord, Inconnus) avec pastille de couleur, compteur par nationalité, encart d'info.
2. Centre : plan du cimetière en vue illustrée (image avec overlay d'épingles positionnées en %, zoom +/- , pan, bouton « Vue aérienne » qui change de fond, boussole, mini-carte « Voir la situation » en bas à droite). Épingles colorées par nationalité ; au survol : tooltip « Tombe n° X » avec animation ; au clic : sélection (halo doré) et ouverture de la fiche. Le filtre grise/masque les épingles non concernées avec transition.
3. Colonne droite : fiche de la personne (lien « Retour au plan », nom, drapeau, naissance, décès, n° de tombe, portrait polaroïd), onglets « Son histoire / Documents / Photos / Sources ». L'onglet Histoire est découpé en 4 blocs avec icône : Avant la guerre, En France, La Résistance, La fin, puis une citation.
- Frise chronologique en bas (Avant 1939 → Après 1945), cliquable : met en avant la section correspondante de la fiche.
- Exemple de données : José Martínez (Espagnol, né le 12/03/1910 à Valence, mort le 18/08/1944 à Cerdon, tombe n°23).

# Page 2 – « Les histoires » (/histoires/:id)
Layout 3 zones :
- Gauche (panneau sombre) : portrait, nom, nationalité, dates, tombe, citation manuscrite, menu (Son parcours / Documents d'archives / Photos / Sources), encart « En bref », bouton « Télécharger sa fiche complète » (génère un PDF avec jsPDF).
- Centre : grande carte illustrée Espagne → France → Ain avec rose des vents, échelle, légende (Espagne, Arrivée, Internement, Travail forcé, Évasion, Maquis, Combats/Libération, Sépulture ; trait plein = parcours principal, pointillé = fuite). Le tracé est une polyligne SVG animée (stroke-dashoffset) qui se dessine étape par étape ; chaque étape est un marqueur icône coloré avec étiquette (nom + date).
- Droite (papier ancien) : « Son parcours », liste verticale de 8 étapes numérotées (pastille colorée reliée par une ligne), chacune avec titre, dates, texte et photo d'archive en sépia.
- Interactions : cliquer une étape dans la liste centre/zoome la carte sur le marqueur et l'anime ; cliquer un marqueur fait défiler la liste jusqu'à l'étape ; bouton « Lecture automatique » qui parcourt les étapes ; ScrollSpy qui synchronise carte et liste.
- Exemple de données : Joaquim Uroz (Espagnol, 1914–1944, tombe n°12), 8 étapes de la guerre d'Espagne à la sépulture à Cerdon.

# Modèle de données (TypeScript)
Person { id, name, nationality, birth{date,place}, death{date,place}, graveNumber, portrait, quote, mapPosition{x,y}, story{before,inFrance,resistance,end}, steps: Step[], documents[], photos[], sources[] }
Step { order, type, title, dateRange, description, coords[lat,lng], image }
Génère 8 personnes d'exemple (dont José Martínez et Joaquim Uroz) + un script pour en ajouter facilement via JSON.

# Autres pages
Accueil, La mémoire, Ressources : pages simples au même style, avec recherche globale par nom (autocomplétion) dans le header.

# Livrables
- Code propre, composants réutilisables (MapPlan, NationalityFilter, PersonCard, Timeline, RouteMap, StepList, PaperPanel)
- README avec instructions d'installation et de déploiement sur GitHub Pages (workflow GitHub Actions)
- Images placeholders dans /public/assets, faciles à remplacer par les vraies illustrations
- Performance : lazy loading des images, Lighthouse > 90
