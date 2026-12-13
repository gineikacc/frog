// Lyrics are fetched at runtime (never bundled) from LRCLIB, with Lyrics.ovh
// as a fallback. Successful results are cached in localStorage per video id.

const LYRICS_TIMEOUT = 12000;
const CACHE_PREFIX = "chansons.lyrics.v2.";

const EN_STOP = new Set((
  "the you your and with that this have from they what when where there their " +
  "are was were been will would could should just like dont im its of to is my " +
  "we he she but not all if so"
).split(" "));

const normText = str => (str || "")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function mostlyEnglish(line) {
  const words = (line.toLowerCase().match(/[a-z][a-z'\u2019]*/g) || [])
    .map(w => w.replace(/['\u2019]/g, ""));
  if (words.length < 5) return false;
  const en = words.filter(w => EN_STOP.has(w)).length;
  return en >= 3 && en / words.length >= 0.3;
}

export function sanitizeLyrics(raw, song) {
  if (!raw) return "";

  const t = raw.normalize("NFC")
    .replace(/\r/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    // Every apostrophe variant (including fullwidth ＇ and modifier letters)
    // becomes the French typographic apostrophe.
    .replace(/[\u2018\u2019\u201B\u2032\u02BC\u02B9\uFF07\u0060\u00B4]/g, "\u2019")
    .replace(/'/g, "\u2019")
    .replace(/，/g, ", ").replace(/。/g, ".").replace(/！/g, "!").replace(/？/g, "?")
    .replace(/：/g, ":").replace(/；/g, ";").replace(/（/g, "(").replace(/）/g, ")")
    .replace(/\u00a0/g, " ");

  const titleN = normText(song.title);
  const artistNs = [song.artist, song.lyricsQuery?.artist]
    .map(normText).filter(Boolean);
  const out = [];
  let contentSeen = 0;

  for (const rawLine of t.split("\n")) {
    const line = rawLine.trim();
    if (!line) { out.push(""); continue; }
    if (/[\u3400-\u9fff\uac00-\ud7af]/.test(line)) continue;   // Chinese/Japanese/Korean lines
    if (/^\[.*\]$/.test(line)) continue;                       // [Refrain], [Paroles de ...]
    if (/^(paroles?|lyrics|translation|traduction)\b/i.test(line)) continue;
    if (/^(refrain|couplet|pont|intro|outro)\b/i.test(line) && line.length < 24) continue;
    if (/(lyrics\.ovh|genius\.com|musixmatch|paroles2chansons)/i.test(line)) continue;
    if (/^[·•\-–—*\.\s]+$/.test(line)) continue;
    if (mostlyEnglish(line)) continue;                         // translated lines

    const n = normText(line);
    if (!n) continue;

    const looksLikeHeader =
      artistNs.includes(n) ||
      (/[-–—]/.test(line) && (n.includes(titleN) || artistNs.some(a => n.includes(a))));
    if (looksLikeHeader && contentSeen < 2) continue;

    out.push(line);
    contentSeen++;
  }

  let text = out.join("\n").replace(/\n{3,}/g, "\n\n").trim();

  // Last-resort formatting: if a source gives one flat block with no blank
  // lines, group lines into 4-line stanzas so verses stay visually separated.
  if (text && !/\n[ \t]*\n/.test(text)) {
    const lines = text.split("\n");
    if (lines.length >= 12) {
      const chunks = [];
      for (let i = 0; i < lines.length; i += 4) {
        chunks.push(lines.slice(i, i + 4).join("\n"));
      }
      text = chunks.join("\n\n");
    }
  }

  return text;
}

// Pick the best LRCLIB entry: strong title/artist match, French text, and
// — importantly — entries that keep blank lines between verses.
export function pickLRCLIB(results, song) {
  if (!Array.isArray(results)) return null;

  const q = song.lyricsQuery || {artist: song.artist, title: song.title};
  const title = normText(q.title);
  const artist = normText(q.artist);
  let best = null;
  let bestScore = -Infinity;

  for (const r of results) {
    const p = r && r.plainLyrics;
    if (typeof p !== "string" || p.trim().length < 80) continue;
    if (/[\u3400-\u9fff\uac00-\ud7af]/.test(p)) continue;

    const track = normText(r.trackName);
    const who = normText(r.artistName);
    const titleHit = track === title ? 3
      : (track.includes(title) || title.includes(track)) ? 2 : 0;
    if (!titleHit) continue;
    const artistHit = who === artist ? 3
      : (who.includes(artist) || artist.includes(who)) ? 2 : 0;

    const name = r.trackName || "";
    const penalty = /(karaoke|instrumental)/i.test(name) ? 10
      : /(remix|reprise|cover|acoustic|8d|sped up|slowed)/i.test(name) ? 4 : 0;
    const blanks = Math.min(8, (p.match(/\n[ \t]*\n/g) || []).length);
    // Length matters: very short entries are usually abridged, so a slightly
    // less exact match with the full song text should win.
    const completeness = Math.min(6, p.length / 250);
    const score = titleHit * 6 + artistHit * 4 + blanks * 1.5 + completeness - penalty;

    if (score > bestScore) { bestScore = score; best = r; }
  }

  return best;
}

async function fetchJSON(url, signal) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), LYRICS_TIMEOUT);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener("abort", onAbort, {once: true});

  try {
    const res = await fetch(url, {signal: ctrl.signal, cache: "no-store"});
    if (!res.ok) throw new Error("http-" + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

export async function fetchLyrics(song, signal) {
  const q = song.lyricsQuery || {artist: song.artist, title: song.title};
  let text = "";

  // 1) LRCLIB first: its plainLyrics usually keep the blank lines between verses.
  try {
    const url = "https://lrclib.net/api/search?q=" +
      encodeURIComponent(q.artist + " " + q.title);
    const results = await fetchJSON(url, signal);
    const pick = pickLRCLIB(results, song);
    if (pick) text = sanitizeLyrics(pick.plainLyrics || "", song);
  } catch (err) {
    if (signal?.aborted) throw err; // the user moved on; do not fall back
  }

  // 2) Lyrics.ovh fallback.
  if (text.replace(/\s/g, "").length < 60) {
    try {
      const url = "https://api.lyrics.ovh/v1/" +
        encodeURIComponent(q.artist) + "/" + encodeURIComponent(q.title);
      const data = await fetchJSON(url, signal);
      text = sanitizeLyrics(data.lyrics || "", song);
    } catch (err) {
      if (signal?.aborted) throw err;
      text = "";
    }
  }

  if (text.replace(/\s/g, "").length < 60) {
    throw new Error("lyrics-not-found");
  }
  return text;
}

export function readLyricsCache(videoId) {
  try { return localStorage.getItem(CACHE_PREFIX + videoId) || ""; }
  catch { return ""; }
}

export function writeLyricsCache(videoId, text) {
  try { localStorage.setItem(CACHE_PREFIX + videoId, text); }
  catch { /* private mode / quota */ }
}
