// ---------------------------------------------------------------------------
// Validate the editorial catalog.
//
// Usage: npm run check
//
// Catches the mistakes that are easy to make when adding songs: unknown facet
// ids, duplicated slugs, missing fields, an era that does not match the year,
// and songs that are silently duplicated under another slug.
// ---------------------------------------------------------------------------

import { songs } from "../src/lib/catalog/songs.js";
import {
  roles,
  eras,
  genres,
  themes,
  levels,
  regions
} from "../src/lib/catalog/taxonomy.js";

const allowed = {
  roles: new Set(roles.map(item => item.id)),
  era: new Set(eras.map(item => item.id)),
  genres: new Set(genres.map(item => item.id)),
  themes: new Set(themes.map(item => item.id)),
  level: new Set(levels.map(item => item.id)),
  region: new Set(regions.map(item => item.id))
};

const errors = [];
const slugs = new Set();
const identities = new Map();

const fold = value => value
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/gi, " ")
  .trim()
  .toLowerCase();

const eraFor = year => {
  if (year < 1950) return "pre1950";
  if (year < 1960) return "1950s";
  if (year < 1970) return "1960s";
  if (year < 1980) return "1970s";
  if (year < 1990) return "1980s";
  if (year < 2000) return "1990s";
  if (year < 2010) return "2000s";
  if (year < 2020) return "2010s";
  return "2020s";
};

for (const song of songs) {
  const where = song.id || song.title || "(unknown song)";

  if (!song.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(song.id)) {
    errors.push(`${where}: id must be a kebab-case slug`);
  }
  if (slugs.has(song.id)) errors.push(`${where}: duplicate id`);
  slugs.add(song.id);

  for (const field of ["title", "artist", "note", "year", "level", "region", "era"]) {
    if (!song[field]) errors.push(`${where}: missing ${field}`);
  }
  if (!Number.isInteger(song.year) || song.year < 1700 || song.year > 2100) {
    errors.push(`${where}: implausible year ${song.year}`);
  }
  if (!Array.isArray(song.roles) || song.roles.length === 0) {
    errors.push(`${where}: roles must be a non-empty array`);
  }
  if (!Array.isArray(song.genres) || song.genres.length === 0) {
    errors.push(`${where}: genres must be a non-empty array`);
  }
  if (!Array.isArray(song.themes) || song.themes.length === 0) {
    errors.push(`${where}: themes must be a non-empty array`);
  }

  for (const role of song.roles || []) {
    if (!allowed.roles.has(role)) errors.push(`${where}: unknown role "${role}"`);
  }
  for (const genre of song.genres || []) {
    if (!allowed.genres.has(genre)) errors.push(`${where}: unknown genre "${genre}"`);
  }
  for (const theme of song.themes || []) {
    if (!allowed.themes.has(theme)) errors.push(`${where}: unknown theme "${theme}"`);
  }
  if (!allowed.era.has(song.era)) errors.push(`${where}: unknown era "${song.era}"`);
  if (!allowed.level.has(song.level)) errors.push(`${where}: unknown level "${song.level}"`);
  if (!allowed.region.has(song.region)) errors.push(`${where}: unknown region "${song.region}"`);
  if (song.era !== eraFor(song.year)) {
    errors.push(`${where}: era "${song.era}" does not match year ${song.year}`);
  }

  const identity = `${fold(song.title)}|${fold(song.artist)}`;
  if (identities.has(identity)) {
    errors.push(`${where}: same title/artist as ${identities.get(identity)}`);
  }
  identities.set(identity, song.id);
}

if (errors.length) {
  console.error(`✗ ${errors.length} catalogue error(s):\n`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

const countries = new Set(songs.map(song => song.region));
console.log(`✓ ${songs.length} songs, ${slugs.size} unique ids, no duplicates`);
console.log(
  `  ${new Set(songs.flatMap(song => song.roles)).size} roles · ` +
  `${new Set(songs.map(song => song.era)).size} eras · ` +
  `${new Set(songs.flatMap(song => song.genres)).size} genres · ` +
  `${new Set(songs.flatMap(song => song.themes)).size} themes · ` +
  `${countries.size} regions`
);
