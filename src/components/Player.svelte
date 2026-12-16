<script>
  import { fmtViews } from "../lib/format.js";
  import { labelsFor } from "../lib/catalog/index.js";

  let { song = null, onprev, onnext, onfilter } = $props();

  const embedUrl = $derived(
    song?.videoId
      ? `https://www.youtube-nocookie.com/embed/${song.videoId}?autoplay=1&rel=0&modestbranding=1`
      : ""
  );

  const youtubeHref = $derived(
    song ? (song.videoId
      ? `https://www.youtube.com/watch?v=${song.videoId}`
      : song.youtubeSearch) : "#"
  );
</script>

<div class="player">
  <div class="stage">
    {#if song?.videoId}
      {#key song.videoId}
        <iframe
          src={embedUrl}
          title={song.videoTitle}
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      {/key}
    {:else}
      <div class="placeholder">
        <div class="disc"></div>
        {#if song}
          <p>Vidéo non indexée pour l’instant.</p>
          <a class="lyrics-external" href={song.youtubeSearch} target="_blank" rel="noopener">
            Chercher sur YouTube ↗
          </a>
        {:else}
          <p>Choisissez une chanson pour lancer la vidéo</p>
        {/if}
      </div>
    {/if}
  </div>

  <div class="now">
    {#if song}
      <p class="song-title">{song.title}</p>
      <p class="song-artist">
        {song.artist} · {song.year} ·
        {labelsFor("region", song.region)[0]}
      </p>

      <div class="tag-row">
        {#each song.roles as role (role)}
          <button class="tag role" title="Filtrer par ce rôle" onclick={() => onfilter?.("roles", role)}>
            {labelsFor("roles", [role])[0]}
          </button>
        {/each}
        <button class="tag level" title="Filtrer par niveau" onclick={() => onfilter?.("level", song.level)}>
          {labelsFor("level", song.level)[0]}
        </button>
      </div>

      <p class="why"><span>Pourquoi ?</span> {song.note}</p>

      <div class="meta-tags">
        {#each song.genres as genre (genre)}
          <button class="meta-tag" title="Filtrer par genre" onclick={() => onfilter?.("genre", genre)}>
            {labelsFor("genres", [genre])[0]}
          </button>
        {/each}
        {#each song.themes.slice(0, 5) as theme (theme)}
          <button class="meta-tag" title="Filtrer par thème" onclick={() => onfilter?.("theme", theme)}>
            {labelsFor("themes", [theme])[0]}
          </button>
        {/each}
      </div>

      <div class="vmeta">
        <div class="bar"></div>
        <div style="min-width:0">
          {#if song.videoTitle}
            <p class="vt">{song.videoTitle}</p>
            <p class="vc">{song.channel} · {fmtViews(song.views)} vues</p>
          {:else}
            <p class="vt">Métadonnées YouTube non disponibles</p>
            <p class="vc">Utilisez le bouton ci-dessous pour chercher la vidéo.</p>
          {/if}
        </div>
      </div>
    {:else}
      <p class="song-title">Prêt à écouter</p>
      <p class="song-artist">&nbsp;</p>
    {/if}

    <div class="controls">
      <button class="ctl" title="Précédent (←)" onclick={onprev}>← Précédent</button>
      <button class="ctl" title="Suivant (→)" onclick={onnext}>Suivant →</button>
      {#if song}
        <a class="ctl" href={youtubeHref} target="_blank" rel="noopener">
          <span class="yt">▶</span> {song.videoId ? "YouTube" : "Chercher"}
        </a>
      {/if}
    </div>
  </div>
</div>
