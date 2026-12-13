<script>
  import { fetchLyrics, readLyricsCache, writeLyricsCache } from "../lib/lyrics.js";

  let { song = null } = $props();

  let text = $state("");
  let status = $state("idle"); // idle | loading | ready | error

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
    if (!current) {
      text = "";
      status = "idle";
      return;
    }

    const cached = readLyricsCache(current.videoId);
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
        writeLyricsCache(current.videoId, result);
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
