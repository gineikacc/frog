# Chansons françaises

A local, faceted catalog of French-language songs for learning **vocabulary,
music, language and culture through lyrics**. Pick a song, watch its video, read
the lyrics, and see why it belongs in the collection.

Built with **Svelte 5 + Vite**.

## Run it

```bash
npm install
npm run dev
```

Then open <http://localhost:8000>.

Or use the convenience script:

```bash
./serve.sh
```

YouTube blocks iframe playback from `file://`, so the app must be served over
HTTP. The page shows a warning if it detects `file://`.

### Production build

```bash
npm run build
npm run preview
```

The built site is in `dist/`.

## What the catalog is

The catalog is not a single ranked chart. It is a **faceted language-learning
corpus**: songs are included for different reasons and can be filtered/grouped
along several independent axes.

Every song has:

- **roles** — why it is here: `canon`, `icone`, `sommet`, `tube`, `engage`,
  `poesie`, `recit`, `fete`, `culture`, `apprendre`, `moderne`, `francophonie`,
  `humour`, `live`;
- **era** — pre-1950 to 2020s;
- **genres** — chanson, yé-yé, rock, rap, électro, jazz, folk, etc.;
- **themes** — love, exile, war, work, Paris, nostalgia, etc.;
- **level** — A2 / B1 / B2 / C1 learning difficulty;
- **region** — France, Belgium, Quebec, francophone Africa, Caribbean, Switzerland;
- a short **note** explaining why the song earns its place.

Filtering is faceted: multiple roles are OR'd, different facets are AND'd. You
can group the list by collection, era, genre, theme, level, region, or artist,
and sort it chronologically, by YouTube views, by title or by artist. The list
shows each song's view count. Search covers titles, artists, years, notes and all
facet labels. Role, genre, theme and level tags in the player are clickable
shortcuts into the filters.

See [`docs/catalogue.md`](docs/catalogue.md) for the full taxonomy and editorial
method.

## Project layout

```
src/
  App.svelte                  layout, filter state, selection, keyboard shortcuts
  app.css                     all styles
  main.js                     Svelte entry point
  components/
    SongList.svelte           search, filters, grouped track list
    Player.svelte             YouTube embed, song metadata, role/theme tags, note
    Lyrics.svelte             lyrics fetching, cache, rendering
  lib/
    catalog/
      taxonomy.js             roles, eras, genres, themes, levels, regions
      songs.js                the editorial catalog — edit this to add songs
      youtube.json            generated YouTube metadata (video ids, views, etc.)
      index.js                joins editorial + YouTube data, adds track numbers
      filter.js               search, faceted filtering, grouping
    lyrics.js                 LRCLIB / Lyrics.ovh logic and formatting
    format.js                 view-count formatting
scripts/
  enrich-youtube.mjs          fills youtube.json from YouTube search
  check-catalog.mjs           validates facets, slugs and era/year pairs
docs/
  catalogue.md                taxonomy, research notes, maintenance guide
```

## Adding songs

Add an object to [`src/lib/catalog/songs.js`](src/lib/catalog/songs.js):

```js
{
  id: "titre-de-la-chanson",       // stable kebab-case id, no accents
  title: "Titre de la chanson",
  artist: "Artiste",
  year: 1970,
  roles: ["canon", "sommet"],       // first role = primary role
  era: "1970s",
  genres: ["chanson"],
  themes: ["amour", "temps"],
  level: "B1",
  region: "fr",
  note: "Why this song matters for language, music and culture."
}
```

Then fetch YouTube metadata:

```bash
npm run enrich                    # only songs without video data
npm run enrich -- --refresh       # re-query every song
npm run enrich -- --only=formidable,djadja
npm run enrich -- --inspect="Georges Brassens Le Gorille"
```

`--inspect` prints the top YouTube results for a query without writing anything,
which is useful when an automatic match looks wrong.

Validate the editorial data (facet ids, duplicate slugs, era/year consistency):

```bash
npm run check
```

`youtube.json` is generated and committed, so the app works without a network
call. If an automatic match is wrong, edit that entry manually or rerun with
`--only=<id>`.

## Lyrics

Lyrics are fetched at runtime — none are bundled with the app. The app tries
[LRCLIB](https://lrclib.net) first because it usually preserves blank lines
between verses, then falls back to [Lyrics.ovh](https://lyrics.ovh). Results are
cached in `localStorage` per video id (or song id when no video is indexed).

Text is sanitized to French typographic apostrophes (`’`), translated lines are
filtered out, and flat sources are grouped into stanzas.

If an upload is a cover, parody or viral clip whose YouTube credits differ from
the original song, add a `lyricsQuery: {artist, title}` to the catalog entry so
the lyrics lookup targets the original release.

## Keyboard shortcuts

- `/` — focus search
- `←` / `→` — previous / next song in the current filter
- `r` — random song from the current filter
