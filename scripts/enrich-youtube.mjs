// ---------------------------------------------------------------------------
// Fill src/lib/catalog/youtube.json from YouTube search results.
//
// Usage:
//   npm run enrich             # only songs without YouTube data
//   npm run enrich -- --refresh  # re-query every song
//   npm run enrich -- --only=la-vie-en-rose,formidable
//
// The script prefers official artist channels, Topic channels and VEVO, and
// penalises karaoke, covers, remixes and instrumentals. It is intentionally
// conservative: a missing result is better than a wrong video.
// ---------------------------------------------------------------------------

import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { songs } from "../src/lib/catalog/songs.js";

const execFileAsync = promisify(execFile);

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const youtubePath = path.join(root, "src/lib/catalog/youtube.json");

const args = process.argv.slice(2);
const refresh = args.includes("--refresh");
const onlyArg = args.find(arg => arg.startsWith("--only="));
const only = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",")) : null;
const inspectArg = args.find(arg => arg.startsWith("--inspect="));

const existing = JSON.parse(fs.readFileSync(youtubePath, "utf8"));

const norm = value => (value || "")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

function parseViews(text) {
  if (!text) return 0;
  const raw = text.replace(/\u00a0/g, " ").replace(/\s/g, "").replace(",", ".");
  const match = raw.match(/([\d.]+)([KMB])?/i);
  if (!match) return 0;
  const value = Number(match[1]);
  const unit = (match[2] || "").toUpperCase();
  if (unit === "B") return Math.round(value * 1e9);
  if (unit === "M") return Math.round(value * 1e6);
  if (unit === "K") return Math.round(value * 1e3);
  return Math.round(value);
}

function parseDuration(text) {
  if (!text) return 0;
  const parts = text.split(":").map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function extractInitialData(html) {
  const match = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

function collectVideos(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (node.videoRenderer) {
    const video = node.videoRenderer;
    out.push({
      videoId: video.videoId,
      videoTitle: video.title?.runs?.map(run => run.text).join("") || "",
      channel: video.ownerText?.runs?.[0]?.text || "",
      viewsText: video.viewCountText?.simpleText || video.shortViewCountText?.simpleText || "",
      lengthText: video.lengthText?.simpleText || "",
      badges: (video.badges || [])
        .map(badge => badge.metadataBadgeRenderer?.label)
        .filter(Boolean)
    });
  }
  for (const key in node) collectVideos(node[key], out);
  return out;
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";
const ACCEPT_LANGUAGE = "fr-FR,fr;q=0.9,en;q=0.8";

function searchUrl(query) {
  return "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(query) + "&hl=fr&gl=FR";
}

function videosFromHtml(html) {
  const data = extractInitialData(html);
  if (!data) throw new Error("no ytInitialData");
  return collectVideos(data);
}

async function searchWithFetch(query) {
  const response = await fetch(searchUrl(query), {
    headers: { "user-agent": USER_AGENT, "accept-language": ACCEPT_LANGUAGE }
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return videosFromHtml(await response.text());
}

// Node's fetch sometimes gets trapped in YouTube's consent redirect loop while
// curl goes straight through. Use curl as a fallback rather than losing songs.
async function searchWithCurl(query) {
  const { stdout } = await execFileAsync("curl", [
    "-sSL", "--max-time", "30",
    "-A", USER_AGENT,
    "-H", "accept-language: " + ACCEPT_LANGUAGE,
    searchUrl(query)
  ], { maxBuffer: 24 * 1024 * 1024 });
  return videosFromHtml(stdout);
}

async function searchOnce(query) {
  try {
    return await searchWithFetch(query);
  } catch (error) {
    console.warn(`    fetch failed (${error.message}); falling back to curl`);
    return await searchWithCurl(query);
  }
}

async function search(query) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await searchOnce(query);
    } catch (error) {
      lastError = error;
      const cause = error.cause?.code || error.cause?.message || "";
      console.warn(`    retry ${attempt}/3 (${error.message}${cause ? ": " + cause : ""})`);
      await sleep(1500 * attempt);
    }
  }
  throw lastError;
}

const BAD_TITLE = /(karaoke|karaoké|instrumental|cover|reprise|remix|8d|sped up|slowed|parodie|reaction|tuto|tutorial|piano|guitare|drums|batterie|ringtone|nightcore)/i;
const TV_TITLE = /(the voice|star academy|nouvelle star|x factor|incroyable talent|tribute|hommage|orchestra|orchestre)/i;
const LIVE_TITLE = /(live|concert|en public|festival|session|acoustic|acoustique)/i;
const LYRICS_TITLE = /(lyrics|paroles|parole|lyric)/i;

function scoreVideo(video, song) {
  const title = norm(video.videoTitle);
  const channel = norm(video.channel);
  const songTitle = norm(song.title);
  const artist = norm(song.artist.replace(/&/g, " "));
  const artistTokens = artist.split(" ").filter(token => token.length > 2);

  let score = 0;
  if (title === songTitle) score += 10;
  else if (title.includes(songTitle)) score += 7;
  else if (songTitle.length > 5 && title.replace(/\s/g, "").includes(songTitle.replace(/\s/g, ""))) score += 6;
  else return -Infinity;

  if (title.includes(artist)) score += 4;
  if (channel.includes(artist)) score += 5;
  else if (artistTokens.length && artistTokens.every(token => channel.includes(token))) score += 4;

  if (/vevo/.test(channel)) score += 3;
  if (/topic/.test(channel)) score += 3;
  if (/officiel|official/.test(channel) || /officiel|official/.test(title)) score += 2;

  if (BAD_TITLE.test(video.videoTitle)) score -= 12;
  if (TV_TITLE.test(video.videoTitle) || TV_TITLE.test(video.channel)) score -= 10;
  if (LIVE_TITLE.test(video.videoTitle)) score -= 2;
  if (LYRICS_TITLE.test(video.videoTitle)) score -= 1;

  const seconds = parseDuration(video.lengthText);
  if (seconds > 0) {
    if (seconds < 75) score -= 3;
    if (seconds > 480) score -= 2;
    score += 1;
  }

  const views = parseViews(video.viewsText);
  if (views > 0) score += Math.min(4, Math.log10(views) / 1.6);
  return score;
}

function chooseVideo(videos, song) {
  let best = null;
  let bestScore = -Infinity;
  for (const video of videos) {
    const score = scoreVideo(video, song);
    if (score > bestScore) {
      bestScore = score;
      best = video;
    }
  }
  if (!best || bestScore < 0) return null;
  return {
    videoId: best.videoId,
    videoTitle: best.videoTitle,
    channel: best.channel,
    views: parseViews(best.viewsText),
    duration: parseDuration(best.lengthText)
  };
}

async function main() {
  if (inspectArg) {
    const query = inspectArg.slice("--inspect=".length);
    const videos = await search(query);
    videos.slice(0, 12).forEach((video, index) => {
      console.log(
        `${index + 1}. ${video.videoId}  ${video.channel}  ` +
        `${video.lengthText || "?"}  ${video.viewsText || "?"}\n   ${video.videoTitle}`
      );
    });
    return;
  }

  const targets = songs.filter(song => {
    if (only && !only.has(song.id)) return false;
    return refresh || !existing[song.id]?.videoId;
  });

  if (!targets.length) {
    console.log("Nothing to enrich.");
    return;
  }

  console.log(`Enriching ${targets.length} song(s)…`);
  let done = 0;
  let failed = 0;

  // One request at a time: YouTube starts returning connection errors when
  // several search pages are requested in parallel from the same address.
  const queue = [...targets];
  const workers = Array.from({ length: 1 }, async () => {
    while (queue.length) {
      const song = queue.shift();
      const query = `${song.artist} ${song.title}`;
      try {
        const videos = await search(query);
        const pick = chooseVideo(videos, song);
        if (!pick) {
          failed++;
          console.warn(`  ✗ ${song.artist} — ${song.title}: no confident match`);
        } else {
          existing[song.id] = pick;
          fs.writeFileSync(youtubePath, JSON.stringify(existing, null, 2) + "\n");
          console.log(`  ✓ ${song.title} → ${pick.videoId} (${pick.channel})`);
        }
      } catch (error) {
        failed++;
        console.warn(`  ! ${song.artist} — ${song.title}: ${error.message}`);
      }
      done++;
      if (done % 10 === 0) console.log(`  … ${done}/${targets.length}`);
      await sleep(700);
    }
  });

  await Promise.all(workers);
  console.log(`Done. ${done - failed} matched, ${failed} failed.`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
