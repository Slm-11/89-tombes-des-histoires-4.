/* ------------------------------------------------------------------
   Données du site. Pour ajouter une personne : copier un objet de
   PEOPLE, changer l'id, remplir les champs et déposer les images dans
   assets/people/<id>/ (portrait.jpg, etape-1.jpg …).
   ⚠ Les personnes ci-dessous sont des EXEMPLES (sample: true) :
   à remplacer par les données historiques vérifiées.
------------------------------------------------------------------- */

const NATIONALITIES = [
  { id: 'francais', fr: 'Français',       en: 'French',       color: '#3b82f6', flag: 'linear-gradient(90deg,#1f4fb4 33%,#fff 33% 66%,#d3202f 66%)' },
  { id: 'espagnol', fr: 'Espagnols',      en: 'Spanish',      color: '#d4333f', flag: 'linear-gradient(180deg,#c60b1e 25%,#ffc400 25% 75%,#c60b1e 75%)' },
  { id: 'italien',  fr: 'Italiens',       en: 'Italian',      color: '#2f9e63', flag: 'linear-gradient(90deg,#009246 33%,#fff 33% 66%,#ce2b37 66%)' },
  { id: 'polonais', fr: 'Polonais',       en: 'Polish',       color: '#f0a830', flag: 'linear-gradient(180deg,#fff 50%,#dc143c 50%)' },
  { id: 'russe',    fr: 'Russes',         en: 'Russian',      color: '#8b6fd1', flag: 'linear-gradient(180deg,#fff 33%,#1c3f94 33% 66%,#d52b1e 66%)' },
  { id: 'nordafr',  fr: 'Afrique du Nord', en: 'North Africa', color: '#4f9a94', flag: 'linear-gradient(90deg,#0a7a3d 50%,#fff 50%)' },
  { id: 'inconnu',  fr: 'Inconnus',       en: 'Unknown',      color: '#8a8d93', flag: 'linear-gradient(135deg,#777,#aaa)' }
];

/* Lieux du fond de carte « parcours » (coordonnées dans le viewBox 800×760) */
const PLACES = {
  madrid:  { x: 128, y: 140, label: 'Madrid' },
  valence: { x: 178, y: 300, label: 'Valence' },
  arrivee: { x: 255, y: 205, label: 'France' },
  camp:    { x: 345, y: 315, label: 'Camp' },
  ain:     { x: 305, y: 415, label: 'Ain' },
  evasion: { x: 385, y: 485, label: 'Évasion' },
  maquis:  { x: 475, y: 548, label: 'Maquis' },
  combats: { x: 550, y: 612, label: 'Combats' },
  cerdon:  { x: 630, y: 686, label: 'Cerdon' }
};

/* Types d'étapes : couleur + pictogramme + libellé de légende */
const STEP_TYPES = {
  espagne:    { color: '#d4333f', icon: '✊', fr: 'Espagne',              en: 'Spain' },
  france:     { color: '#2f6fd6', icon: '➜', fr: 'France (arrivée)',     en: 'France (arrival)' },
  internement:{ color: '#5b6573', icon: '⛓', fr: 'Internement',          en: 'Internment' },
  travail:    { color: '#e8832a', icon: '⛏', fr: 'Travail forcé',        en: 'Forced labour' },
  evasion:    { color: '#f2b705', icon: '➤', fr: 'Évasion',              en: 'Escape' },
  maquis:     { color: '#c0283a', icon: '✦', fr: 'Maquis',               en: 'Maquis' },
  combats:    { color: '#6d3fb0', icon: '✸', fr: 'Combats / Libération', en: 'Fighting / Liberation' },
  sepulture:  { color: '#c0539a', icon: '✝', fr: 'Sépulture',            en: 'Burial' }
};

const PEOPLE = [
  {
    id: 'jose-martinez', sample: true,
    name: 'José Martínez', nationality: 'espagnol',
    birth: { date: '12 mars 1910', place: 'Valence (Espagne)' },
    death: { date: '18 août 1944', place: 'Cerdon (Ain)' },
    years: '1910 - 1944', graveNumber: 23,
    portrait: 'assets/people/jose-martinez/portrait.jpg',
    quote: 'Je me bats pour la liberté, pour ma famille et pour un monde meilleur.',
    mapPosition: { x: 52, y: 46 },
    story: {
      before:     'José Martínez est né à Valence en Espagne. Ouvrier agricole, il s’engage dans l’armée républicaine pendant la guerre d’Espagne (1936-1939).',
      inFrance:   'Après la défaite républicaine, il fuit l’Espagne et arrive en France en 1939 avec sa famille. Il est interné dans un camp.',
      resistance: 'En 1943, il rejoint le maquis Verduraz dans le Bugey. Il participe à plusieurs actions de sabotage et d’aide aux aviateurs alliés.',
      end:        'Il est tué lors d’une attaque allemande le 18 août 1944 à Cerdon.'
    },
    brief: 'José Martínez est né à Valence en 1910. Républicain espagnol, il arrive en France en 1939, est interné, puis rejoint le maquis Verduraz en 1943. Il meurt à Cerdon le 18 août 1944.',
    steps: [
      { type: 'espagne',     place: 'valence', title: 'Valence : une jeunesse ouvrière', dates: '1910 – 1936', text: 'Né à Valence, il travaille comme ouvrier agricole.' },
      { type: 'espagne',     place: 'madrid',  title: 'Guerre d’Espagne',                dates: '1936 – 1939', text: 'Il s’engage dans l’armée républicaine.' },
      { type: 'france',      place: 'arrivee', title: 'Exil en France',                  dates: '1939',        text: 'Après la défaite, il franchit la frontière avec sa famille.' },
      { type: 'internement', place: 'camp',    title: 'Internement',                     dates: '1939 – 1940', text: 'Il est interné dans un camp.' },
      { type: 'maquis',      place: 'maquis',  title: 'Maquis Verduraz',                 dates: '1943 – 1944', text: 'Il rejoint le maquis dans le Bugey : sabotages et aide aux aviateurs alliés.' },
      { type: 'sepulture',   place: 'cerdon',  title: 'Mort et mémoire',                 dates: '18 août 1944', text: 'Tué lors d’une attaque allemande à Cerdon, il repose dans le cimetière.' }
    ],
    documents: [{ title: 'Fiche « Mort pour la France » (à ajouter)', ref: 'Mémoire des hommes' }],
    photos: [],
    sources: [{ label: 'Mémoire des hommes', url: 'https://www.memoiredeshommes.sga.defense.gouv.fr/' }]
  },
  {
    id: 'joaquim-uroz', sample: true,
    name: 'Joaquim Uroz', nationality: 'espagnol',
    birth: { date: '1914', place: 'Madrid (Espagne)' },
    death: { date: '1944', place: 'Cerdon (Ain)' },
    years: '1914 - 1944', graveNumber: 12,
    portrait: 'assets/people/joaquim-uroz/portrait.jpg',
    quote: 'Je ne suis pas seulement un réfugié, je suis un homme qui se bat pour la liberté.',
    mapPosition: { x: 28, y: 22 },
    story: {
      before:     'Joaquim Uroz est né à Madrid en 1914. Républicain, il combat le régime franquiste pendant la guerre civile (1936-1939).',
      inFrance:   'Il arrive en France en 1939, est interné puis envoyé dans l’Ain comme travailleur forcé en novembre 1940.',
      resistance: 'Il s’évade en juillet 1943 avec trois compagnons et rejoint le maquis Verduraz, où il devient « Jacky ».',
      end:        'Il participe aux combats de la Libération de l’Ain, est tué en 1944 et repose aujourd’hui à Cerdon.'
    },
    brief: 'Joaquim Uroz est né à Madrid en 1914. Républicain espagnol pendant la guerre d’Espagne, il arrive en France en 1939. Interné puis envoyé travailler dans l’Ain en novembre 1940, il s’évade en juillet 1943 avec trois compagnons et rejoint le maquis Verduraz. Il participe ensuite à la Résistance dans l’Ain jusqu’à la Libération. Il meurt en 1944.',
    steps: [
      { type: 'espagne',     place: 'madrid',  title: 'Espagne : la guerre civile', dates: '1936 – 1939',        text: 'Joaquim Uroz combat pour la République espagnole contre le régime franquiste.' },
      { type: 'france',      place: 'arrivee', title: 'Exil en France',             dates: '1939',               text: 'Après la défaite, il fuit l’Espagne et arrive en France comme réfugié.' },
      { type: 'internement', place: 'camp',    title: 'Internement',                dates: '1939 – 1940',        text: 'Il est interné dans un camp (Drôme ou Isère), puis envoyé dans l’Ain comme travailleur forcé.' },
      { type: 'travail',     place: 'ain',     title: 'Travail forcé dans l’Ain',   dates: 'Novembre 1940',      text: 'Il travaille dans les bois de l’Abergement-de-Varey dans des conditions difficiles.' },
      { type: 'evasion',     place: 'evasion', title: 'Évasion',                    dates: 'Juillet 1943',       text: 'Avec trois compagnons, il s’évade et sabote leur lieu de travail avant de rejoindre le maquis.' },
      { type: 'maquis',      place: 'maquis',  title: 'Maquis Verduraz',            dates: 'Été 1943 – 1944',    text: 'Il devient « Jacky » et participe aux actions de la Résistance dans l’Ain.' },
      { type: 'combats',     place: 'combats', title: 'Libération',                 dates: 'Septembre 1944',     text: 'Il participe aux combats pour la libération de l’Ain.' },
      { type: 'sepulture',   place: 'cerdon',  title: 'Mort et mémoire',            dates: '1944',               text: 'Il est tué en 1944 et repose aujourd’hui à Cerdon.' }
    ],
    documents: [{ title: 'Registre d’internement (à ajouter)', ref: 'Archives départementales de l’Ain' }],
    photos: [],
    sources: [
      { label: 'Archives départementales de l’Ain', url: 'https://archives.ain.fr/' },
      { label: 'Mémoire des hommes', url: 'https://www.memoiredeshommes.sga.defense.gouv.fr/' }
    ]
  },
  {
    id: 'luigi-bianchi', sample: true,
    name: 'Luigi Bianchi', nationality: 'italien',
    birth: { date: '3 mai 1919', place: 'Turin (Italie)' },
    death: { date: '2 septembre 1944', place: 'Cerdon (Ain)' },
    years: '1919 - 1944', graveNumber: 31,
    portrait: 'assets/people/luigi-bianchi/portrait.jpg',
    quote: 'La liberté n’a pas de frontière.',
    mapPosition: { x: 20, y: 52 },
    story: {
      before: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      inFrance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      resistance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      end: 'Fiche d’exemple : à remplacer par la biographie réelle.'
    },
    brief: 'Fiche d’exemple.', steps: [], documents: [], photos: [], sources: []
  },
  {
    id: 'jan-kowalski', sample: true,
    name: 'Jan Kowalski', nationality: 'polonais',
    birth: { date: '14 juin 1916', place: 'Cracovie (Pologne)' },
    death: { date: '20 août 1944', place: 'Cerdon (Ain)' },
    years: '1916 - 1944', graveNumber: 47,
    portrait: 'assets/people/jan-kowalski/portrait.jpg',
    quote: 'Pour votre liberté et la nôtre.',
    mapPosition: { x: 78, y: 40 },
    story: {
      before: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      inFrance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      resistance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      end: 'Fiche d’exemple : à remplacer par la biographie réelle.'
    },
    brief: 'Fiche d’exemple.', steps: [], documents: [], photos: [], sources: []
  },
  {
    id: 'ivan-petrov', sample: true,
    name: 'Ivan Petrov', nationality: 'russe',
    birth: { date: '9 novembre 1921', place: 'Kiev (URSS)' },
    death: { date: '25 août 1944', place: 'Cerdon (Ain)' },
    years: '1921 - 1944', graveNumber: 52,
    portrait: 'assets/people/ivan-petrov/portrait.jpg',
    quote: 'Fiche d’exemple.',
    mapPosition: { x: 38, y: 36 },
    story: {
      before: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      inFrance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      resistance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      end: 'Fiche d’exemple : à remplacer par la biographie réelle.'
    },
    brief: 'Fiche d’exemple.', steps: [], documents: [], photos: [], sources: []
  },
  {
    id: 'ahmed-benali', sample: true,
    name: 'Ahmed Benali', nationality: 'nordafr',
    birth: { date: '1920', place: 'Constantine (Algérie)' },
    death: { date: '1944', place: 'Cerdon (Ain)' },
    years: '1920 - 1944', graveNumber: 64,
    portrait: 'assets/people/ahmed-benali/portrait.jpg',
    quote: 'Fiche d’exemple.',
    mapPosition: { x: 68, y: 66 },
    story: {
      before: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      inFrance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      resistance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      end: 'Fiche d’exemple : à remplacer par la biographie réelle.'
    },
    brief: 'Fiche d’exemple.', steps: [], documents: [], photos: [], sources: []
  },
  {
    id: 'marcel-dupont', sample: true,
    name: 'Marcel Dupont', nationality: 'francais',
    birth: { date: '22 janvier 1923', place: 'Nantua (Ain)' },
    death: { date: '18 août 1944', place: 'Cerdon (Ain)' },
    years: '1923 - 1944', graveNumber: 5,
    portrait: 'assets/people/marcel-dupont/portrait.jpg',
    quote: 'Fiche d’exemple.',
    mapPosition: { x: 55, y: 34 },
    story: {
      before: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      inFrance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      resistance: 'Fiche d’exemple : à remplacer par la biographie réelle.',
      end: 'Fiche d’exemple : à remplacer par la biographie réelle.'
    },
    brief: 'Fiche d’exemple.', steps: [], documents: [], photos: [], sources: []
  },
  {
    id: 'inconnu-41', sample: true,
    name: 'Soldat inconnu', nationality: 'inconnu',
    birth: { date: 'Inconnue', place: 'Inconnu' },
    death: { date: '1944', place: 'Cerdon (Ain)' },
    years: '? - 1944', graveNumber: 41,
    portrait: 'assets/people/inconnu-41/portrait.jpg',
    quote: 'Fiche d’exemple.',
    mapPosition: { x: 32, y: 70 },
    story: {
      before: 'Identité non établie.',
      inFrance: 'Identité non établie.',
      resistance: 'Identité non établie.',
      end: 'Identité non établie.'
    },
    brief: 'Identité non établie.', steps: [], documents: [], photos: [], sources: []
  }
];

/* Frise chronologique de la page « Le cimetière » */
const TIMELINE = [
  { id: 'avant',  block: 'before',     icon: '🏛', fr: 'Avant 1939',  frSub: 'Leur pays d’origine',            en: 'Before 1939',  enSub: 'Their home country' },
  { id: 'exil',   block: 'inFrance',   icon: '🚢', fr: '1939-1940',   frSub: 'L’exil et la fuite',             en: '1939-1940',    enSub: 'Exile and flight' },
  { id: 'camps',  block: 'inFrance',   icon: '⛓', fr: '1940-1942',   frSub: 'L’internement, le travail forcé', en: '1940-1942',    enSub: 'Internment, forced labour' },
  { id: 'resist', block: 'resistance', icon: '🌲', fr: '1943-1944',   frSub: 'La Résistance',                  en: '1943-1944',    enSub: 'The Resistance' },
  { id: 'apres',  block: 'end',        icon: '🕊', fr: 'Après 1945',  frSub: 'La mémoire',                     en: 'After 1945',   enSub: 'Remembrance' }
];
