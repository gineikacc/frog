// ---------------------------------------------------------------------------
// Song catalog
//
// To add a song, append an object to this array:
//
//   {
//     title: "Titre de la chanson",
//     artist: "Artiste",
//     year: 1970,
//     videoId: "YouTube video id",          // the part after watch?v=
//     videoTitle: "Exact YouTube title",
//     channel: "YouTube channel name",
//     views: 1234567,
//     lyricsQuery: { artist: "Artiste", title: "Titre pour la recherche" }
//   }
//
// `lyricsQuery` is optional: it is only needed when the lyrics databases use a
// different artist/title than the video (alternative version, cover, etc.).
// The track numbers (`n`) are generated from the array order, so do not add
// them manually.
// ---------------------------------------------------------------------------

export const songs = [
  {title: "La Vie en rose",             artist: "Édith Piaf",                              year: 1947, videoId: "qPU8mENUBXk", videoTitle: "La Vie En Rose", channel: "Edith Piaf - Topic", views: 14176217},
  {title: "La Mer",                     artist: "Charles Trenet",                          year: 1946, videoId: "3E8NpkTRcVI", videoTitle: "La mer", channel: "Charles Trenet - Topic", views: 2481073},
  {title: "Non, je ne regrette rien",   artist: "Édith Piaf",                              year: 1960, videoId: "Q3Kvu6Kgp88", videoTitle: "Edith Piaf - Non, Je ne regrette rien", channel: "ondrejtis", views: 122719200},
  {title: "Les Copains d'abord",        artist: "Georges Brassens",                        year: 1964, videoId: "PT7U_GzRIv0", videoTitle: "Georges Brassens – Les copains d'abord (Audio Officiel)", channel: "Georges Brassens", views: 8658833},
  {title: "Ne me quitte pas",           artist: "Jacques Brel",                            year: 1959, videoId: "oR_SZR_tmxM", videoTitle: "Jacques Brel - Ne me quitte pas", channel: "JacquesBrelVEVO", views: 19764817},
  {title: "La Bohème",                  artist: "Charles Aznavour",                        year: 1965, videoId: "fVfnEyLOkrM", videoTitle: "Charles Aznavour - La bohème (Official Lyrics Video)", channel: "AznavourVEVO", views: 92271726},
  {title: "Les Champs-Élysées",         artist: "Joe Dassin",                              year: 1969, videoId: "1JhYYUWOBBs", videoTitle: "Joe Dassin - Les Champs-Elysées (Lyrics Video)", channel: "joedassinVEVO", views: 13719649},
  {title: "Je t'aime... moi non plus",  artist: "Serge Gainsbourg & Jane Birkin",          year: 1969, videoId: "GlpDf6XX_j0", videoTitle: "Serge Gainsbourg & Jane Birkin - Je t'aime... moi non plus/Original videoclip (Fontana 1969)", channel: "mtorringa", views: 21824549},
  {title: "L'Aigle noir",               artist: "Barbara",                                 year: 1970, videoId: "d9cEY13bUTo", videoTitle: "BARBARA ....L'aigle noir (1970)", channel: "Valere Delcros", views: 10493722},
  {title: "Comme d'habitude",           artist: "Claude François",                         year: 1967, videoId: "qjpRSREHX1Y", videoTitle: "Claude Francois - Comme d'habitude (Official Lyric Video)", channel: "Claude François", views: 4183608},
  {title: "Laisse béton",               artist: "Renaud",                                  year: 1977, videoId: "6uvdSHkKj00", videoTitle: "Renaud - Laisse béton", channel: "RenaudVEVO", views: 6055045},
  {title: "Hexagone",                   artist: "Renaud",                                  year: 1975, videoId: "v9j7oWUuH18", videoTitle: "Renaud - Hexagone (Audio Officiel)", channel: "RenaudVEVO", views: 8943151},
  {title: "Mistral gagnant",            artist: "Renaud",                                  year: 1985, videoId: "_YqzuE-5RE8", videoTitle: "Renaud - Mistral gagnant (Clip officiel)", channel: "Renaud", views: 39332301},
  {title: "L'Aventurier",               artist: "Indochine",                               year: 1982, videoId: "M7X6oYg6iro", videoTitle: "Indochine - L'aventurier (Clip officiel)", channel: "indochineVEVO", views: 67356346},
  {title: "Pour que tu m'aimes encore", artist: "Céline Dion",                             year: 1995, videoId: "AzaTyxMduH4", videoTitle: "Céline Dion - Pour que tu m'aimes encore (Vidéo officielle remasterisée en HD)", channel: "CelineDionVEVO", views: 270270222},
  {title: "Je danse le Mia",            artist: "IAM",                                     year: 1993, videoId: "7ceNf9qJjgc", videoTitle: "IAM - Je danse le Mia (Clip officiel)", channel: "IAM Officiel", views: 56416214},
  {title: "L'Envie d'aimer",            artist: "Daniel Lévi",                             year: 2000, videoId: "mCog_OTKjjE", videoTitle: "Daniel Levi - l'envie d'aimer (les dix commandements)", channel: "Karina Karina", views: 70239393},
  {title: "Formidable",                 artist: "Stromae",                                 year: 2013, videoId: "S_xH7noaqTA", videoTitle: "Stromae - Formidable (ceci n'est pas une leçon)", channel: "Stromae", views: 430231731},
  {title: "Alors on danse",             artist: "Stromae",                                 year: 2009, videoId: "VHoT4N43jK8", videoTitle: "Stromae - Alors on danse (Official Video)", channel: "StromaeVEVO", views: 589369848, lyricsQuery: {artist: "Stromae", title: "Alors on danse - Radio Edit"}},
  {title: "Désenchantée",               artist: "Mylène Farmer",                           year: 1991, videoId: "lzGmpqN9zZc", videoTitle: "Mylène Farmer - Désenchantée - HD", channel: "prokoman1", views: 23217687},
  {title: "Papaoutai",                  artist: "Stromae",                                 year: 2013, videoId: "oiKj0Z_Xnjc", videoTitle: "Stromae - papaoutai (Official Video)", channel: "StromaeVEVO", views: 1288077613},
  {title: "La Tribu de Dana",           artist: "Manau",                                   year: 1998, videoId: "80hMEKlLVgQ", videoTitle: "Manau - La tribu de Dana (Clip Officiel remasterisé)", channel: "ManauVEVO", views: 129867167},
  {title: "Basique",                    artist: "Orelsan",                                 year: 2017, videoId: "2bjk26RwjyU", videoTitle: "OrelSan - Basique [CLIP OFFICIEL]", channel: "orelsan", views: 119785383},
  {title: "La grenade",                 artist: "Clara Luciani",                           year: 2018, videoId: "85m-Qgo9_nE", videoTitle: "Clara Luciani - La grenade (Clip officiel)", channel: "ClaraLucianiVEVO", views: 90881486},
  {title: "La Marseillaise",            artist: "Claude Joseph Rouget de Lisle",           year: 1792, videoId: "PIQSEq6tEVs", videoTitle: "French National Anthem - \"La Marseillaise\" (FR/EN)", channel: "BlueMarbleNations", views: 15135865, lyricsQuery: {artist: "Les Stentors", title: "La Marseillaise"}},
  {title: "Le Chant des partisans",     artist: "Anna Marly; Joseph Kessel; Maurice Druon", year: 1943, videoId: "dJI5cEd-nwM", videoTitle: "Germaine Sablon - Le chant des partisans [video 1963]", channel: "azriel321", views: 1059663, lyricsQuery: {artist: "Germaine Sablon", title: "Le Chant des partisans"}},
  {title: "Le Temps des cerises",       artist: "Antoine Renard; Jean-Baptiste Clément",   year: 1866, videoId: "OidIzOPERp8", videoTitle: "Musique de la Commune de Paris - 1871 - Le temps des cerises", channel: "Klim Sanguine", views: 277647, lyricsQuery: {artist: "Yves Montand", title: "Le Temps des cerises"}},
  {title: "Les Feuilles mortes",        artist: "Yves Montand",                            year: 1945, videoId: "Xo1C6E7jbPw", videoTitle: "YVES MONTAND - Les Feuilles Mortes", channel: "Δημήτρης Βογιατζόγλου", views: 17973917},
  {title: "Sous le ciel de Paris",      artist: "Édith Piaf",                              year: 1951, videoId: "SC06NyI6KKU", videoTitle: "Edith Piaf - Sous le ciel de paris (Audio officiel)", channel: "Edith Piaf Officiel", views: 5630136}
].map((song, index) => ({...song, n: index + 1}));
