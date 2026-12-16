// ---------------------------------------------------------------------------
// Catalog assembly
//
// `songs.js` holds the editorial data (the part a human curates).
// `youtube.json` holds the volatile YouTube data (video ids, titles, views).
// This module joins the two and adds generated fields such as track numbers.
// ---------------------------------------------------------------------------

import { songs as editorial } from "./songs.js";
import youtube from "./youtube.json";
import { roleMap, eraMap, genreMap, themeMap, levelMap, regionMap } from "./taxonomy.js";

function youtubeSearch(song) {
  return "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(`${song.artist} ${song.title}`);
}

const ordered = [...editorial].sort(
  (a, b) => a.year - b.year || a.title.localeCompare(b.title, "fr")
);

export const songs = ordered.map((song, index) => {
  const yt = youtube[song.id] || {};
  return {
    ...song,
    ...yt,
    n: index + 1,
    youtubeSearch: youtubeSearch(song)
  };
});

export const songsById = new Map(songs.map(song => [song.id, song]));

export const totalViews = songs.reduce((sum, song) => sum + (song.views || 0), 0);

export const stats = {
  count: songs.length,
  roles: new Set(songs.flatMap(song => song.roles)).size,
  eras: new Set(songs.map(song => song.era)).size,
  genres: new Set(songs.flatMap(song => song.genres)).size,
  themes: new Set(songs.flatMap(song => song.themes)).size,
  regions: new Set(songs.map(song => song.region)).size,
  totalViews
};

export function labelsFor(facet, ids) {
  const map = {
    roles: roleMap,
    era: eraMap,
    genres: genreMap,
    themes: themeMap,
    level: levelMap,
    region: regionMap
  }[facet];
  const list = Array.isArray(ids) ? ids : [ids];
  return list.map(id => map?.[id]?.label ?? id);
}
