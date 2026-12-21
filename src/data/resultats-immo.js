/*
 * Résultats immobilier (un client de Supra v3, non nommé sur la page) : seule source des chiffres, des vidéos et de la méthode
 * de la page /resultats/immobilier.
 *
 * Chiffres : `affiche` est le texte exact montré à la fin du compteur (ne pas arrondir ni recalculer).
 * `cible`, `decimales`, `avant` et `apres` servent seulement à l'animation du compteur.
 * Espaces : \u202f entre les milliers, \u00a0 avant « € » et après « × » (pas de retour à la ligne au milieu).
 */

/* Le client n'est pas nommé sur la page publique. */
export const CLIENT = 'un de nos clients'

export const CHIFFRES = [
  {
    id: 'cpl',
    titre: 'Coût par lead',
    affiche: '8\u00a0€',
    cible: 8,
    decimales: 0,
    avant: '',
    apres: '\u00a0€',
    legende: 'par lead très qualifié, potentiel acheteur',
    souligne: 'par lead très qualifié',
  },
  {
    id: 'leads',
    titre: 'Leads',
    affiche: '3\u202f257',
    cible: 3257,
    decimales: 0,
    avant: '',
    apres: '',
    legende: 'contacts acheteurs reçus via Meta Ads',
  },
  {
    id: 'roi',
    titre: 'ROI',
    affiche: '×\u00a0320',
    cible: 320,
    decimales: 0,
    avant: '×\u00a0',
    apres: '',
    legende: "1\u00a0€ de publicité = 320\u00a0€ de chiffre d'affaires",
  },
]

/* Note de source sous les chiffres, en morceaux : les mots clés (true) sont en gras et animés. */
export const SOURCE_PARTS = [
  ['Meta Ads', true],
  [", compte publicitaire d'un de nos clients, du ", false],
  ['1er juin au 20 décembre 2026 (6\u00a0mois)', true],
  ['. ROI\u00a0: ', false],
  ["chiffre d'affaires des ventes", true],
  [' (', false],
  ['90 appartements', true],
  [', prix moyen ', false],
  ['160\u202f000\u00a0€', true],
  [', chiffres du client) divisé par le ', false],
  ['budget publicitaire', true],
  ['.', false],
]

export const SOURCE = SOURCE_PARTS.map(([texte]) => texte).join('')

/*
 * Vidéos (verticales, 720×1280, compressées). Pour en ajouter une : déposer le .mp4 et son affiche .jpg
 * dans public/media/resultats-immo/, puis ajouter une ligne dans la bonne liste (durée en secondes).
 */
const M = '/media/resultats-immo'
const v = (fichier, angle, titre, duree) => ({ id: fichier, angle, titre, duree, src: `${M}/${fichier}.mp4`, poster: `${M}/${fichier}.jpg` })

/* Les publicités Meta Ads du client des 3 chiffres. */
export const VIDEOS = [
  v('pub-art-de-vivre', 'Art de vivre', "Marrakech, l'art de vivre et la marque du programme", 34),
  v('pub-visite', "Preuve à l'appui", "Visite d'un appartement : matériaux, équipements, service, localisation", 26),
  v('pub-se-projeter', 'Se projeter', 'Une question pour se projeter, puis la résidence et le quartier', 32),
  v('pub-urgence', 'Urgence (FOMO)', 'Le programme est un succès, il reste encore du choix', 20),
  v('pub-localisation', 'Localisation', "Guéliz d'abord, puis la piscine, le rooftop et la salle de sport", 27),
  v('pub-residence-boutique', 'Le concept', 'Une résidence boutique : haut standing et conciergerie intégrée', 26),
  v('pub-investir', 'Investir', 'Un appartement sans effort : localisation, haut standing, conciergerie', 24),
  v('pub-journal', 'Rendement locatif', 'Le journal, le rendement locatif et le prix au mètre carré', 25),
]

/*
 * Pubs de Faissal pour Off Market Properties (en néerlandais) : un autre client que celui des 3 chiffres,
 * sans lien avec les 3 chiffres. La pastille de la carte porte le nom du client.
 */
const OFF_MARKET = 'Off Market Properties'
export const OFF_MARKET_VIDEOS = [
  { ...v('offmarket-faissal', OFF_MARKET, 'Faissal se présente : des biens hors marché à Marrakech', 30), client: OFF_MARKET },
  { ...v('offmarket-sport', OFF_MARKET, "Ce que le sport et l'immobilier ont en commun", 40), client: OFF_MARKET },
]

/* Autres films immobiliers de Supra v3, hors campagne des 3 chiffres (dans la bande, sans lien avec les chiffres). */
export const AUTRES_VIDEOS = [
  v('villa-mysk', 'Home tour', 'La villa Mysk, pièce par pièce', 41),
  v('villa-amelkis', 'Home tour', 'Une villa à Amelkis, de la piscine au salon', 32),
  v('villas-pub-nl', 'Publicité', 'Un programme de villas, en néerlandais', 33),
]

/* Pub de Youssra, conseillère immobilière (client non nommé dans la vidéo) : la pastille porte son prénom. */
export const YOUSSRA_VIDEO = {
  ...v('youssra-cle-en-main', 'Youssra', 'Investir ou se loger à Marrakech : un accompagnement clé en main', 26),
  client: 'Youssra, conseillère immobilière',
}

/*
 * Ordre de la bande vidéo : les pubs du client des 3 chiffres (présentées par Ehab) sont intercalées avec les autres,
 * jamais plus de deux d'affilée (la bande tourne en boucle : la dernière touche la première).
 */
export const BANDE = [
  'pub-art-de-vivre',
  'youssra-cle-en-main',
  'pub-visite',
  'offmarket-faissal',
  'pub-se-projeter',
  'villa-mysk',
  'pub-urgence',
  'pub-localisation',
  'villas-pub-nl',
  'pub-residence-boutique',
  'offmarket-sport',
  'pub-investir',
  'villa-amelkis',
  'pub-journal',
]

/* Image de partage (réseaux sociaux) : l'affiche de la visite, recadrée en 1200×630. */
export const OG_IMAGE = `https://www.suprav3.com${M}/og-resultats-immobilier.jpg`

/* La méthode en 3 vagues. */
export const VAGUES = [
  {
    n: 'Vague 1',
    quand: '',
    titre: 'Lancement',
    texte: "4 publicités, 4 angles différents. Meta pousse celles qui font venir le plus d'acheteurs.",
  },
  {
    n: 'Vague 2',
    quand: 'début septembre',
    titre: 'Relance',
    texte: '4 nouveaux angles, avant que le public se lasse.',
  },
  {
    n: 'Vague 3',
    quand: '',
    titre: 'FOMO',
    texte: "Un message d'urgence qui pousse les hésitants à demander leur sélection.",
  },
]

/* ── Textes de la landing (même structure que /votre-projet) ─────────────── */

export const PATH = '/resultats/immobilier'

export const OUVERTURE = {
  eyebrow: 'Meta Ads • Immobilier • Marrakech',
  /* Deux lignes ; chaque ligne en deux rangées (empilées sur mobile), la première rangée en retrait. */
  title: [['Stratégie et', 'vidéos qui'], ['propulsent']],
  /* « vos » + « ventes. » : le second mot monte en escalier au-dessus d'une courbe de croissance */
  highlight: ['vos', 'ventes.'],
  lead: 'Campagne Meta Ads pour un de nos clients, à Marrakech. Tournage, montage, publicités\u00a0: on fait tout.',
}

export const APPEL = {
  title: ['Et si on lançait', 'votre programme ?'],
  text: 'Dites-nous qui vous êtes et quand vous voulez commencer. On vous rappelle pour parler de votre programme.',
  small: '20 minutes. Aucun engagement.',
}

/* Formulaire court : deux questions, puis nom et téléphone. `label` sert au récapitulatif et à l'email interne. */
export const FORMULAIRE = {
  name: 'parcours_immobilier',
  title: 'On commence par votre projet.',
  microcopy: 'Deux questions, puis vos coordonnées.',
  submit: 'Être rappelé',
  steps: [
    {
      id: 'profil',
      label: 'Profil',
      question: 'Vous êtes…',
      options: [
        { id: 'promoteur', label: 'Promoteur immobilier' },
        { id: 'agence', label: 'Agence immobilière' },
        { id: 'investisseur', label: 'Propriétaire ou investisseur' },
        { id: 'autre', label: 'Autre' },
      ],
    },
    {
      id: 'lancement',
      label: 'Lancement',
      question: 'Quand voulez-vous lancer vos pubs ?',
      options: [
        { id: 'immediat', label: 'Immédiatement' },
        { id: '30-jours', label: 'Dans les 30 jours' },
        { id: '3-mois', label: 'Dans les 3 mois' },
        { id: 'renseignement', label: 'Simple renseignement' },
      ],
    },
    { id: 'contact', label: 'Contact', question: 'Où vous rappeler ?' },
  ],
}

export const METHODE = {
  eyebrow: 'La méthode',
  title: ['Trois vagues,', 'pas une seule pub.'],
  text: 'Du 1er juin au 20 décembre 2026, la campagne a avancé par vagues.',
}

/* Barre d'action collée en bas de l'écran (StickyCta.jsx). */
export const STICKY = {
  title: 'À votre tour ?',
  sub: 'Tournage, montage, pubs Meta : on fait tout.',
  button: 'Je lance mes pubs',
}

/*
 * « On fait tout » : la fiche de présentation Supra v3 (stratégie, tournage, pubs, CRM, site, réseaux)
 * ramenée à l'immobilier. Une carte par métier, icône 3D en tête.
 */
export const SERVICES = {
  eyebrow: 'Ce que nous faisons',
  title: ['On fait tout,', 'du brief aux leads.'],
  text: [
    'Un seul interlocuteur, du premier brief à la diffusion.',
    "Il centralise vos demandes, vos retours et vos validations, puis coordonne toute l'équipe.",
  ],
  items: [
    { id: 'strategie', icon: 'leads', label: 'Stratégie & scripts', text: 'On fixe les priorités avec vous, puis on écrit les scripts, les accroches et les textes des pubs.' },
    { id: 'tournage', icon: 'video', label: 'Tournage & montage', text: 'Nos trois cadreurs filment le programme, les visites et le quartier. Direction artistique et montage inclus.' },
    { id: 'pubs', icon: 'meta', label: 'Pubs & mesure', text: 'On teste plusieurs accroches sur Meta, TikTok ou Snapchat et on garde celles qui font venir des acheteurs.' },
    { id: 'crm', icon: 'roi', label: 'Suivi des leads', text: 'On installe votre CRM pour centraliser les contacts acheteurs et suivre chaque demande.' },
    { id: 'site', icon: 'relance', label: 'Site & identité', text: 'Logo, charte, site du programme et référencement Google.' },
    { id: 'reseaux', icon: 'clock', label: 'Réseaux sociaux', text: 'On programme les publications et on anime la communauté autour du programme.' },
  ],
}

/* Passage à l'action : les 4 étapes pour démarrer et pourquoi le faire maintenant. */
export const DEMARRAGE = {
  eyebrow: 'Comment on démarre',
  title: ['Valider, signer,', 'lancer.'],
  steps: ['Validation des modalités', 'Signature du bon de commande', 'Réservation des ressources', 'Lancement des campagnes'],
  whyTitle: 'Pourquoi agir maintenant ?',
  why: [
    'Chaque semaine de décalage repousse vos premiers contacts acheteurs.',
    "Un lancement rapide vous donne l'avance commerciale sur votre programme.",
    "L'équipe et le tournage peuvent être réservés dès le prochain cycle.",
  ],
  quote: 'Quand le cadre est clair, la décision devient naturelle.',
}
