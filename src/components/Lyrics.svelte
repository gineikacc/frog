<script>
  import { fetchLyrics, readLyricsCache, writeLyricsCache } from "../lib/lyrics.js";

  let { song = null } = $props();

  let text = $state("");
  let status = $state("idle"); // idle | loading | ready | error
  let copied = $state(false);
  let copyTimer;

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
    status === "ready" ? text.split(/\n{2,}/).filter(stanza => stanza.trim()) : []
  );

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

  <div class="lyrics-body" aria-live="polite">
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
      {#each stanzas as stanza, index (index)}
        <p>{stanza}</p>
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
