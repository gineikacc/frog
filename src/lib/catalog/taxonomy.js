// ---------------------------------------------------------------------------
// Catalog taxonomy
//
// Every song is described on several independent axes. The most important one
// is `roles`: the reason(s) a song belongs in a language-learning canon.
//
// The order of each array is meaningful:
//   - it is the order used in the UI;
//   - the first role/genre/theme of a song is its "primary" one, which is what
//     the "group by" view uses.
// ---------------------------------------------------------------------------

export const roles = [
  {
    id: "canon",
    label: "Canon",
    short: "Incontournables",
    description:
      "Songs that define the French-language repertoire: every French speaker knows them, or knows of them."
  },
  {
    id: "icone",
    label: "Icônes",
    short: "Voix & stars",
    description:
      "Star-making performances and era-defining voices: the songs that turned singers into monuments."
  },
  {
    id: "sommet",
    label: "Sommets",
    short: "Chefs-d'œuvre",
    description:
      "Artistic peaks: writing, interpretation or production that critics and musicians keep coming back to."
  },
  {
    id: "tube",
    label: "Tubes",
    short: "Hits populaires",
    description:
      "Massive hits: charts, streaming, weddings, stadiums and singalongs. Pop culture in its purest form."
  },
  {
    id: "engage",
    label: "Engagé",
    short: "Politique & société",
    description:
      "Protest, resistance, war, immigration, inequality and social critique. Songs with something at stake."
  },
  {
    id: "poesie",
    label: "Poésie",
    short: "Texte & expérimentation",
    description:
      "Literary, surreal, art-rock or formally ambitious songs where language itself is the point."
  },
  {
    id: "recit",
    label: "Récits",
    short: "Histoires",
    description:
      "Narrative songs: characters, scenes, twists and endings. Excellent for learning connectors and tenses."
  },
  {
    id: "fete",
    label: "Fête",
    short: "Danser & chanter",
    description:
      "Party, disco, dancefloor and feel-good anthems. Repetition and hooks make them surprisingly good for pronunciation."
  },
  {
    id: "culture",
    label: "Culture",
    short: "Phénomènes & mémoire",
    description:
      "Songs that matter because of what surrounds them: cinema, sport, regional identity, diaspora, national memory."
  },
  {
    id: "apprendre",
    label: "À apprendre",
    short: "Facile & utile",
    description:
      "Clear diction, everyday vocabulary, useful structures: the songs to start with."
  },
  {
    id: "moderne",
    label: "Contemporain",
    short: "2000 → aujourd'hui",
    description:
      "Current French: modern slang, verlan, social media, rap and pop from the last two decades."
  },
  {
    id: "francophonie",
    label: "Francophonie",
    short: "Hors de France",
    description:
      "Belgium, Quebec, Africa, the Caribbean and the Indian Ocean: French as a world language."
  },
  {
    id: "humour",
    label: "Humour",
    short: "Second degré",
    description:
      "Comedy, satire, puns and double meanings. Harder than it looks, and a shortcut into French wit."
  },
  {
    id: "live",
    label: "Scène",
    short: "Hymnes live",
    description:
      "Songs built for the stage: choruses, call-and-response, crowd participation."
  }
];

export const eras = [
  { id: "pre1950", label: "Avant 1950", description: "Heritage, music hall, chanson réaliste." },
  { id: "1950s", label: "Années 1950", description: "Après-guerre, cabarets, débuts du rock." },
  { id: "1960s", label: "Années 1960", description: "Yé-yé, chanson à texte, French pop." },
  { id: "1970s", label: "Années 1970", description: "Chanson d'auteur, rock, disco." },
  { id: "1980s", label: "Années 1980", description: "New wave, synth-pop, variété." },
  { id: "1990s", label: "Années 1990", description: "Rap, rock, dance, comédies musicales." },
  { id: "2000s", label: "Années 2000", description: "Nouvelle chanson, pop, débuts du streaming." },
  { id: "2010s", label: "Années 2010", description: "Rap dominant, électro, pop francophone." },
  { id: "2020s", label: "Années 2020", description: "Langue actuelle, plateformes, nouvelles scènes." }
];

export const genres = [
  { id: "chanson", label: "Chanson française" },
  { id: "realiste", label: "Chanson réaliste" },
  { id: "yeye", label: "Yé-yé" },
  { id: "pop", label: "Pop" },
  { id: "rock", label: "Rock" },
  { id: "punk", label: "Punk" },
  { id: "newwave", label: "New wave" },
  { id: "rap", label: "Rap / hip-hop" },
  { id: "rnb", label: "R&B" },
  { id: "afro", label: "Afro / afropop" },
  { id: "electro", label: "Électro / dance" },
  { id: "jazz", label: "Jazz" },
  { id: "folk", label: "Folk" },
  { id: "musette", label: "Musette / bal" },
  { id: "variete", label: "Variété" },
  { id: "monde", label: "Musiques du monde" },
  { id: "reggae", label: "Reggae" },
  { id: "musical", label: "Comédie musicale" },
  { id: "ost", label: "Bande originale" },
  { id: "classique", label: "Chant classique / hymne" },
  { id: "slam", label: "Slam / spoken word" },
  { id: "disco", label: "Disco" },
  { id: "fusion", label: "Fusion" },
  { id: "zouk", label: "Zouk" }
];

export const themes = [
  // Émotions & relations
  { id: "amour", label: "Amour", group: "Émotions & relations" },
  { id: "amitie", label: "Amitié", group: "Émotions & relations" },
  { id: "famille", label: "Famille", group: "Émotions & relations" },
  { id: "fratrie", label: "Fratrie", group: "Émotions & relations" },
  { id: "tendresse", label: "Tendresse", group: "Émotions & relations" },
  { id: "attachement", label: "Attachement", group: "Émotions & relations" },
  { id: "rupture", label: "Rupture", group: "Émotions & relations" },
  { id: "regret", label: "Regret", group: "Émotions & relations" },
  { id: "doute", label: "Doute", group: "Émotions & relations" },
  { id: "solitude", label: "Solitude", group: "Émotions & relations" },
  { id: "absence", label: "Absence", group: "Émotions & relations" },
  { id: "desenchantement", label: "Désenchantement", group: "Émotions & relations" },
  { id: "detresse", label: "Détresse", group: "Émotions & relations" },
  { id: "angoisse", label: "Angoisse", group: "Émotions & relations" },
  { id: "douleur", label: "Douleur", group: "Émotions & relations" },
  { id: "deuil", label: "Deuil", group: "Émotions & relations" },
  { id: "mort", label: "Mort", group: "Émotions & relations" },
  { id: "emotions", label: "Émotions", group: "Émotions & relations" },
  { id: "resilience", label: "Résilience", group: "Émotions & relations" },
  { id: "espoir", label: "Espoir", group: "Émotions & relations" },
  { id: "bonheur", label: "Bonheur", group: "Émotions & relations" },
  { id: "reve", label: "Rêve", group: "Émotions & relations" },
  // Société & politique
  { id: "politique", label: "Politique", group: "Société & politique" },
  { id: "guerre", label: "Guerre", group: "Société & politique" },
  { id: "paix", label: "Paix", group: "Société & politique" },
  { id: "resistance", label: "Résistance", group: "Société & politique" },
  { id: "liberation", label: "Libération", group: "Société & politique" },
  { id: "liberte", label: "Liberté", group: "Société & politique" },
  { id: "justice", label: "Justice", group: "Société & politique" },
  { id: "societe", label: "Société", group: "Société & politique" },
  { id: "classe", label: "Classe sociale", group: "Société & politique" },
  { id: "inegalite", label: "Inégalité", group: "Société & politique" },
  { id: "racisme", label: "Racisme", group: "Société & politique" },
  { id: "immigration", label: "Immigration", group: "Société & politique" },
  { id: "exil", label: "Exil", group: "Société & politique" },
  { id: "identite", label: "Identité", group: "Société & politique" },
  { id: "feminisme", label: "Féminisme", group: "Société & politique" },
  { id: "genre", label: "Genre", group: "Société & politique" },
  { id: "consentement", label: "Consentement", group: "Société & politique" },
  { id: "prostitution", label: "Prostitution", group: "Société & politique" },
  { id: "travail", label: "Travail", group: "Société & politique" },
  { id: "argent", label: "Argent", group: "Société & politique" },
  { id: "consommation", label: "Consommation", group: "Société & politique" },
  { id: "solidarite", label: "Solidarité", group: "Société & politique" },
  { id: "faim", label: "Faim", group: "Société & politique" },
  { id: "violence", label: "Violence", group: "Société & politique" },
  { id: "prison", label: "Prison", group: "Société & politique" },
  { id: "crime", label: "Crime", group: "Société & politique" },
  { id: "banlieue", label: "Banlieue", group: "Société & politique" },
  { id: "collectif", label: "Collectif", group: "Société & politique" },
  { id: "reseaux-sociaux", label: "Réseaux sociaux", group: "Société & politique" },
  { id: "apparence", label: "Apparence", group: "Société & politique" },
  { id: "manipulation", label: "Manipulation", group: "Société & politique" },
  { id: "ecologie", label: "Écologie", group: "Société & politique" },
  { id: "sante", label: "Santé mentale", group: "Société & politique" },
  { id: "echec", label: "Échec", group: "Société & politique" },
  { id: "vie", label: "Vie", group: "Société & politique" },
  { id: "existence", label: "Existence", group: "Société & politique" },
  // Lieux & voyage
  { id: "paris", label: "Paris", group: "Lieux & voyage" },
  { id: "ville", label: "Ville", group: "Lieux & voyage" },
  { id: "province", label: "Province", group: "Lieux & voyage" },
  { id: "marseille", label: "Marseille", group: "Lieux & voyage" },
  { id: "belgique", label: "Belgique", group: "Lieux & voyage" },
  { id: "afrique", label: "Afrique", group: "Lieux & voyage" },
  { id: "dakar", label: "Dakar", group: "Lieux & voyage" },
  { id: "mer", label: "Mer", group: "Lieux & voyage" },
  { id: "nature", label: "Nature", group: "Lieux & voyage" },
  { id: "voyage", label: "Voyage", group: "Lieux & voyage" },
  { id: "ete", label: "Été", group: "Lieux & voyage" },
  { id: "hiver", label: "Hiver", group: "Lieux & voyage" },
  { id: "nuit", label: "Nuit", group: "Lieux & voyage" },
  { id: "scene", label: "Scène", group: "Lieux & voyage" },
  // Culture, langue & temps
  { id: "musique", label: "Musique", group: "Culture, langue & temps" },
  { id: "danse", label: "Danse", group: "Culture, langue & temps" },
  { id: "fete", label: "Fête", group: "Culture, langue & temps" },
  { id: "nourriture", label: "Nourriture", group: "Culture, langue & temps" },
  { id: "repas", label: "Repas", group: "Culture, langue & temps" },
  { id: "football", label: "Football", group: "Culture, langue & temps" },
  { id: "hommage", label: "Hommage", group: "Culture, langue & temps" },
  { id: "histoire", label: "Histoire", group: "Culture, langue & temps" },
  { id: "religion", label: "Religion", group: "Culture, langue & temps" },
  { id: "langage", label: "Langue & mots", group: "Culture, langue & temps" },
  { id: "muse", label: "Muse", group: "Culture, langue & temps" },
  { id: "poesie", label: "Poésie & images", group: "Culture, langue & temps" },
  { id: "recit", label: "Récit", group: "Culture, langue & temps" },
  { id: "culture", label: "Culture & mythes", group: "Culture, langue & temps" },
  { id: "jeunesse", label: "Jeunesse", group: "Culture, langue & temps" },
  { id: "enfance", label: "Enfance", group: "Culture, langue & temps" },
  { id: "ecole", label: "École", group: "Culture, langue & temps" },
  { id: "temps", label: "Temps", group: "Culture, langue & temps" },
  { id: "nostalgie", label: "Nostalgie", group: "Culture, langue & temps" },
  { id: "routine", label: "Routine", group: "Culture, langue & temps" },
  { id: "attente", label: "Attente", group: "Culture, langue & temps" },
  { id: "choix", label: "Choix", group: "Culture, langue & temps" },
  { id: "avenir", label: "Avenir", group: "Culture, langue & temps" },
  { id: "promesse", label: "Promesse", group: "Culture, langue & temps" },
  { id: "incertitude", label: "Incertitude", group: "Culture, langue & temps" },
  { id: "perseverance", label: "Persévérance", group: "Culture, langue & temps" },
  { id: "ambition", label: "Ambition", group: "Culture, langue & temps" },
  { id: "generosite", label: "Générosité", group: "Culture, langue & temps" },
  { id: "revolte", label: "Révolte", group: "Culture, langue & temps" },
  { id: "humour", label: "Humour", group: "Culture, langue & temps" },
  { id: "vide", label: "Vide", group: "Émotions & relations" },
  { id: "alcool", label: "Alcool", group: "Émotions & relations" },
  { id: "relations", label: "Relations", group: "Émotions & relations" },
  { id: "corps", label: "Corps", group: "Émotions & relations" },
  { id: "fuite", label: "Fuite", group: "Émotions & relations" }
];

export const levels = [
  { id: "A2", label: "A2 · Débutant", description: "Phrases courtes, vocabulaire concret, rythme lent." },
  { id: "B1", label: "B1 · Intermédiaire", description: "Vocabulaire quotidien, quelques images, structures courantes." },
  { id: "B2", label: "B2 · Avancé", description: "Textes plus longs, ironie, registres mélangés." },
  { id: "C1", label: "C1 · Expert", description: "Argot, verlan, poésie dense, références culturelles." }
];

export const regions = [
  { id: "fr", label: "France" },
  { id: "be", label: "Belgique" },
  { id: "qc", label: "Québec" },
  { id: "af", label: "Afrique francophone" },
  { id: "car", label: "Caraïbes / océan Indien" },
  { id: "ch", label: "Suisse" }
];

export const facetGroups = [
  { id: "roles", label: "Pourquoi", items: roles, multi: true },
  { id: "era", label: "Époque", items: eras },
  { id: "genres", label: "Genre", items: genres },
  { id: "themes", label: "Thème", items: themes },
  { id: "level", label: "Niveau", items: levels },
  { id: "region", label: "Région", items: regions }
];

const byId = items => Object.fromEntries(items.map(item => [item.id, item]));

export const roleMap = byId(roles);
export const eraMap = byId(eras);
export const genreMap = byId(genres);
export const themeMap = byId(themes);
export const levelMap = byId(levels);
export const regionMap = byId(regions);

export function facetLabel(facet, id) {
  const map = {
    roles: roleMap,
    era: eraMap,
    genres: genreMap,
    themes: themeMap,
    level: levelMap,
    region: regionMap
  }[facet];
  return map?.[id]?.label ?? id;
}
