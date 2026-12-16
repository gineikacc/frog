# Le catalogue : une collection pour apprendre le français

This document explains how the song catalog is organized, why the fields exist,
and how to keep expanding it without turning it into an unstructured playlist.

## The idea

The catalog is not a "best songs" chart. It is a **language-learning corpus**
built from songs that matter for different reasons:

- some are canonical (everyone knows them);
- some are artistic peaks (the writing or performance is exceptional);
- some are mass hits (useful for pop-culture literacy and easy choruses);
- some are politically or historically important;
- some are unusually good for learning (clear diction, everyday vocabulary);
- some are important because of what surrounds them (cinema, sport, regional
  identity, diaspora, a viral moment).

A song can belong to several of these groups at once. That is the point: the
catalog is faceted, not a single ranked list.

## The axes

Each song carries six independent descriptions.

### 1. `roles` — why the song is here

This is the most important axis, and the one shown as filter chips.

| id | label | what it means |
| --- | --- | --- |
| `canon` | Canon | Defines the French-language repertoire. |
| `icone` | Icônes | Star-making performances and era-defining voices. |
| `sommet` | Sommets | Artistic peaks: writing, interpretation, production. |
| `tube` | Tubes | Massive hits, charts, weddings, stadiums. |
| `engage` | Engagé | Protest, war, resistance, immigration, social critique. |
| `poesie` | Poésie | Literary, surreal, art-rock, language as the subject. |
| `recit` | Récits | Narrative songs with characters and endings. |
| `fete` | Fête | Party, disco, dancefloor, feel-good anthems. |
| `culture` | Culture | Cinema, sport, regional identity, national memory. |
| `apprendre` | À apprendre | Clear diction and useful everyday language. |
| `moderne` | Contemporain | 2000s–2020s French, including slang and verlan. |
| `francophonie` | Francophonie | Belgium, Quebec, Africa, Caribbean, Indian Ocean. |
| `humour` | Humour | Comedy, satire, puns, double meanings. |
| `live` | Scène | Songs built for the stage and crowd participation. |

The **first role** in a song's array is its primary role. Grouping by
"Collection" uses that primary role, so every song appears exactly once. The
filter chips, by contrast, match **any** selected role.

### 2. `era` — when

`pre1950`, `1950s`, `1960s`, `1970s`, `1980s`, `1990s`, `2000s`, `2010s`,
`2020s`.

This is a coarse historical map, not a precise release-date database. Use the
year of the iconic recording/release.

### 3. `genres` — what it sounds like

Chanson, chanson réaliste, yé-yé, pop, rock, punk, new wave, rap, R&B, afro,
electro, jazz, folk, musette, variété, musiques du monde, reggae, zouk, comédie
musicale, bande originale, chant classique, slam, disco, fusion.

A song can have several genres. The first one is the primary genre for grouping.

### 4. `themes` — what it talks about

Themes are grouped in the UI: emotions and relationships, society and politics,
places and travel, culture/language/time. Examples: love, rupture, nostalgia,
exile, immigration, identity, war, resistance, work, money, Paris, the sea,
night, party, religion, humour, freedom, mental health, feminism, language.

The first theme is the primary theme for grouping. The filter matches any theme
on the song.

### 5. `level` — how hard it is for a learner

- `A2`: short sentences, concrete vocabulary, slow or very clear delivery.
- `B1`: everyday vocabulary, some images, common structures.
- `B2`: longer texts, irony, mixed registers.
- `C1`: slang, verlan, dense poetry, many cultural references.

This is a rough editorial judgement, not an official CEFR rating.

### 6. `region` — where the French comes from

`fr` France, `be` Belgium, `qc` Quebec, `af` francophone Africa, `car`
Caribbean/Indian Ocean, `ch` Switzerland.

## How filtering works

- Multiple **roles** are OR'd: `Canon OR Icônes`.
- Different **facets** are AND'd: `Canon` + `1980s` + `rock`.
- Search covers title, artist, year, note, role/genre/theme labels, level and
  region.
- Grouping uses the primary value of the chosen facet: collection, era, genre,
  theme, level, region, or artist.
- Sorting can be chronological (the default), by YouTube views (descending), by
  title or by artist. The list displays each song's view count.

## How to add a song

1. Add an object to `src/lib/catalog/songs.js`.
2. Use a stable `id` (kebab-case, no accents).
3. Fill `title`, `artist`, `year`, `roles`, `era`, `genres`, `themes`, `level`,
   `region`, and a one-sentence `note`.
4. Run `npm run enrich` to fetch YouTube metadata for any song that does not
   have it yet.
5. Run `npm run check` to validate the editorial data.
6. Check the result in `src/lib/catalog/youtube.json`. If the automatic match is
   wrong, delete that entry and run `npm run enrich -- --only=<id>` again, or
   paste the correct video data manually.

The enrichment script prefers official channels, Topic channels and VEVO, and
penalises karaoke, covers, remixes and instrumentals. It is deliberately
conservative: a missing video is better than a wrong one.

## Research notes

The seed list was assembled from a mix of:

- French "greatest songs" lists and forum-style discussions (Superprof's top 25,
  chansonfrancaise.net's top 50, various top-100 lists);
- Wikipedia overviews of *chanson française*, *yé-yé*, *rock français*, *rap
  français*, *chanson engagée* and *variété française*;
- YouTube view counts and official-channel presence as a popularity check;
- editorial judgement about what is useful for a learner: clear diction,
  cultural density, historical importance, and variety of registers.

The catalog intentionally mixes canonical heritage, artistic peaks, massive
hits, protest songs, rap classics, contemporary pop and francophone music from
outside France. It is meant to be argued with and expanded.

## Next steps

- Add per-song vocabulary notes and grammar points.
- Add a "listening path" (beginner → advanced) built from the `level` field.
- Add saved favorites and progress tracking.
- Add lyric excerpts for close reading once licensing/format questions are
  settled.
