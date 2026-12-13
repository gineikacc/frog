# Chansons françaises

A small local playlist: pick a song, watch its YouTube video, and read the
French lyrics.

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

## Adding songs

The catalog lives in [`src/lib/songs.js`](src/lib/songs.js). Append an object to
the array:

```js
{
  title: "Titre de la chanson",
  artist: "Artiste",
  year: 1970,
  videoId: "dQw4w9WgXcQ",          // the part after youtube.com/watch?v=
  videoTitle: "Exact YouTube title",
  channel: "YouTube channel name",
  views: 1234567,
  // Optional: only when the lyrics databases use a different artist/title.
  lyricsQuery: {artist: "Artiste", title: "Titre pour la recherche"}
}
```

Track numbers are generated from the array order, so there is nothing else to
update. The list, search, previous/next navigation and totals update
automatically.

## Lyrics

Lyrics are fetched at runtime — none are bundled with the app. The app tries
[LRCLIB](https://lrclib.net) first because it usually preserves blank lines
between verses, then falls back to [Lyrics.ovh](https://lyrics.ovh). Results are
cached in `localStorage` per video id.

Text is sanitized to French typographic apostrophes (`’`), translated lines are
filtered out, and flat sources are grouped into stanzas.

## Project layout

```
src/
  App.svelte              layout, filtering, song selection, keyboard shortcuts
  app.css                 all styles
  main.js                 Svelte entry point
  components/
    SongList.svelte       search box + track list
    Player.svelte         YouTube embed + track metadata + controls
    Lyrics.svelte         lyrics fetching, cache, rendering
  lib/
    songs.js              the song catalog — edit this to add songs
    lyrics.js             LRCLIB / Lyrics.ovh logic and formatting
    format.js             view-count formatting
```
