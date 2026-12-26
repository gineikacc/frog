<script>
  import { fetchLyrics, readLyricsCache, writeLyricsCache } from "../lib/lyrics.js";

  let { song = null } = $props();

  let text = $state("");
  let status = $state("idle"); // idle | loading | ready | error
  let copied = $state(false);
  let copyTimer;
  let bodyEl = $state(null);
  let fitLines = $state(readPref("chansons.lyricsFit", false));
  let zebra = $state(readPref("chansons.lyricsZebra", true));

  function readPref(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value === "1";
    } catch {
      return fallback;
    }
  }

  function writePref(key, value) {
    try {
      localStorage.setItem(key, value ? "1" : "0");
    } catch { /* private mode / quota */ }
  }

  function toggleFit() {
    fitLines = !fitLines;
    writePref("chansons.lyricsFit", fitLines);
  }

  function toggleZebra() {
    zebra = !zebra;
    writePref("chansons.lyricsZebra", zebra);
  }

  // Scale each line's font size down just enough to keep it on one line.
  // The CSS keeps line-height fixed, so only the overflowing lines shrink.
  function applyFit() {
    if (!bodyEl) return;
    const lines = [...bodyEl.querySelectorAll(".lyric-line")];
    for (const line of lines) line.style.removeProperty("--fit");
    if (!fitLines) return;

    // Read all natural widths before writing scales, to avoid layout thrashing.
    const widths = lines.map(line => {
      const available = line.getBoundingClientRect().width;
      const natural = line.scrollWidth;
      return { line, available, natural };
    });
    for (const { line, available, natural } of widths) {
      if (available > 0 && natural > available) {
        const scale = Math.max(0.01, (available - 1) / natural);
        line.style.setProperty("--fit", scale.toFixed(4));
      }
    }
  }

  async function copyLyrics() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
      } finally {
        area.remove();
      }
    }
    copied = true;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => (copied = false), 1800);
  }

  const searchHref = $derived(
    song
      ? "https://www.google.com/search?q=" +
        encodeURIComponent("paroles " + song.title + " " + song.artist)
      : "#"
  );

  const stanzas = $derived(
    status === "ready"
      ? text
          .split(/\n{2,}/)
          .filter(stanza => stanza.trim())
          .map(stanza => stanza.split("\n"))
      : []
  );

  // Re-fit whenever the text, mode, or rendered lyrics pane changes.
  $effect(() => {
    stanzas;
    fitLines;
    if (!bodyEl) return;
    applyFit();
  });

  // Also re-fit after the column is resized or the font finishes loading.
  $effect(() => {
    if (!bodyEl) return;
    const observer = new ResizeObserver(() => applyFit());
    observer.observe(bodyEl);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) applyFit();
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  });

  $effect(() => {
    const current = song;
    copied = false;
    if (!current) {
      text = "";
      status = "idle";
      return;
    }

    const cacheKey = current.videoId || current.id;
    const cached = readLyricsCache(cacheKey);
    if (cached) {
      text = cached;
      status = "ready";
      return;
    }

    text = "";
    status = "loading";
    const ctrl = new AbortController();

    (async () => {
      try {
        const result = await fetchLyrics(current, ctrl.signal);
        if (ctrl.signal.aborted) return;
        text = result;
        status = "ready";
        writeLyricsCache(cacheKey, result);
      } catch {
        if (!ctrl.signal.aborted) {
          text = "";
          status = "error";
        }
      }
    })();

    return () => ctrl.abort();
  });
</script>

<section class="lyrics-card">
  <div class="lyrics-head">
    <h2>Paroles</h2>
    <span class="fr-badge" title="Paroles en français">FR</span>
    <span class="lyrics-status">
      {status === "loading" ? "chargement…" : status === "error" ? "indisponible" : ""}
    </span>
    <div class="lyrics-tools">
      <button
        class="lyrics-toggle"
        class:active={fitLines}
        type="button"
        aria-pressed={fitLines}
        onclick={toggleFit}
        disabled={status !== "ready" || !text}
        title="Rétrécir les lignes trop longues pour qu’elles ne passent pas à la ligne"
      >
        Ajuster
      </button>
      <button
        class="lyrics-toggle"
        class:active={zebra}
        type="button"
        aria-pressed={zebra}
        onclick={toggleZebra}
        disabled={status !== "ready" || !text}
        title="Teinter une ligne sur deux"
      >
        Zébrer
      </button>
      <button
        class="lyrics-copy"
        type="button"
        onclick={copyLyrics}
        disabled={status !== "ready" || !text}
        title="Copier les paroles"
      >
        {copied ? "Copié ✓" : "Copier"}
      </button>
    </div>
  </div>

  <div
    class="lyrics-body"
    class:fit-lines={fitLines}
    class:zebra={zebra}
    bind:this={bodyEl}
    aria-live="polite"
  >
    {#if !song}
      <p class="lyrics-empty">Les paroles s’afficheront ici quand vous choisirez une chanson.</p>
    {:else if status === "loading"}
      <p class="lyrics-empty loading">Chargement des paroles…</p>
    {:else if status === "error"}
      <p class="lyrics-empty">Paroles indisponibles pour ce titre.</p>
      <a class="lyrics-external" href={searchHref} target="_blank" rel="noopener">
        Chercher les paroles sur le web ↗
      </a>
    {:else}
      {#each stanzas as lines, stanzaIndex (stanzaIndex)}
        <p class="stanza">
          {#each lines as line, lineIndex (lineIndex)}
            <span class="lyric-line">{line}</span>
          {/each}
        </p>
      {/each}
    {/if}
  </div>

  <div class="lyrics-foot">
    <span>
      Paroles :
      <a href="https://lrclib.net" target="_blank" rel="noopener">LRCLIB</a>
      ·
      <a href="https://lyrics.ovh" target="_blank" rel="noopener">Lyrics.ovh</a>
    </span>
    <a href={searchHref} target="_blank" rel="noopener">Chercher ailleurs ↗</a>
  </div>
</section>
