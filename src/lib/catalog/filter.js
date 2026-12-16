// ---------------------------------------------------------------------------
// Searching, filtering and grouping the catalog.
//
// Facets combine like a faceted search:
//   - multiple roles are OR'd (canon OR icon);
//   - different facets are AND'd (canon + 1980s + rock).
// ---------------------------------------------------------------------------

import { facetLabel, eras, genres, themes, levels, regions, roles } from "./taxonomy.js";

const orderMaps = {
  role: new Map(roles.map((item, index) => [item.id, index])),
  era: new Map(eras.map((item, index) => [item.id, index])),
  genre: new Map(genres.map((item, index) => [item.id, index])),
  theme: new Map(themes.map((item, index) => [item.id, index])),
  level: new Map(levels.map((item, index) => [item.id, index])),
  region: new Map(regions.map((item, index) => [item.id, index]))
};

export const groupOptions = [
  { id: "none", label: "Sans groupe" },
  { id: "role", label: "Collection" },
  { id: "era", label: "Époque" },
  { id: "genre", label: "Genre" },
  { id: "theme", label: "Thème" },
  { id: "level", label: "Niveau" },
  { id: "region", label: "Région" },
  { id: "artist", label: "Artiste" }
];

export const sortOptions = [
  { id: "year", label: "Chronologie" },
  { id: "views", label: "Vues décroissantes" },
  { id: "title", label: "Titre A–Z" },
  { id: "artist", label: "Artiste A–Z" }
];

export const emptyFilters = {
  query: "",
  roles: [],
  era: "",
  genre: "",
  theme: "",
  level: "",
  region: ""
};

const fold = value => value
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/œ/g, "oe")
  .replace(/æ/g, "ae")
  .replace(/[’‘]/g, "'")
  .toLowerCase();

export function songSearchText(song) {
  const text = [
    song.title,
    song.artist,
    song.year,
    song.note,
    facetLabel("region", song.region),
    facetLabel("level", song.level),
    ...song.roles.map(id => facetLabel("roles", id)),
    ...song.genres.map(id => facetLabel("genres", id)),
    ...song.themes.map(id => facetLabel("themes", id))
  ].join(" ");
  return fold(text);
}

export function filterSongs(songs, filters) {
  const query = fold(filters.query.trim());

  return songs.filter(song => {
    if (query && !songSearchText(song).includes(query)) return false;
    if (filters.roles.length && !filters.roles.some(role => song.roles.includes(role))) return false;
    if (filters.era && song.era !== filters.era) return false;
    if (filters.genre && !song.genres.includes(filters.genre)) return false;
    if (filters.theme && !song.themes.includes(filters.theme)) return false;
    if (filters.level && song.level !== filters.level) return false;
    if (filters.region && song.region !== filters.region) return false;
    return true;
  });
}

export function sortSongs(songs, sortBy) {
  const list = [...songs];

  if (sortBy === "views") {
    return list.sort((a, b) => (b.views || 0) - (a.views || 0) || a.year - b.year);
  }
  if (sortBy === "title") {
    return list.sort((a, b) => a.title.localeCompare(b.title, "fr"));
  }
  if (sortBy === "artist") {
    return list.sort(
      (a, b) => a.artist.localeCompare(b.artist, "fr") || a.year - b.year
    );
  }
  return list.sort(
    (a, b) => a.year - b.year || a.title.localeCompare(b.title, "fr")
  );
}

function groupKey(song, groupBy) {
  if (groupBy === "artist") return song.artist;
  if (groupBy === "role") return song.roles[0];
  if (groupBy === "era") return song.era;
  if (groupBy === "genre") return song.genres[0];
  if (groupBy === "theme") return song.themes[0];
  if (groupBy === "level") return song.level;
  if (groupBy === "region") return song.region;
  return null;
}

function groupLabel(groupBy, key) {
  if (groupBy === "artist") return key;
  if (groupBy === "role") return facetLabel("roles", key);
  if (groupBy === "era") return facetLabel("era", key);
  if (groupBy === "genre") return facetLabel("genres", key);
  if (groupBy === "theme") return facetLabel("themes", key);
  if (groupBy === "level") return facetLabel("level", key);
  if (groupBy === "region") return facetLabel("region", key);
  return "";
}

export function groupSongs(songs, groupBy) {
  if (!groupBy || groupBy === "none") {
    return [{ key: "all", label: null, songs }];
  }

  const groups = new Map();

  for (const song of songs) {
    const key = groupKey(song, groupBy);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label: groupLabel(groupBy, key),
        order: orderMaps[groupBy]?.get(key) ?? 999,
        songs: []
      });
    }
    groups.get(key).songs.push(song);
  }

  const list = [...groups.values()];
  if (groupBy === "artist") {
    list.sort((a, b) => a.label.localeCompare(b.label, "fr"));
  } else {
    list.sort((a, b) => a.order - b.order);
  }
  return list;
}

export function randomSong(songs) {
  if (!songs.length) return null;
  return songs[Math.floor(Math.random() * songs.length)];
}
