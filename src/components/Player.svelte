<script>
  import { fmtViews } from "../lib/format.js";

  let { song = null, onprev, onnext } = $props();

  const embedUrl = $derived(
    song
      ? `https://www.youtube-nocookie.com/embed/${song.videoId}?autoplay=1&rel=0&modestbranding=1`
      : ""
  );
</script>

<div class="player">
  <div class="stage">
    {#if song}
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
        <p>Select a song to load its video</p>
      </div>
    {/if}
  </div>

  <div class="now">
    {#if song}
      <p class="song-title">{song.title}</p>
      <p class="song-artist">{song.artist} · {song.year}</p>
      <div class="vmeta">
        <div class="bar"></div>
        <div style="min-width:0">
          <p class="vt">{song.videoTitle}</p>
          <p class="vc">{song.channel} · {fmtViews(song.views)} views</p>
        </div>
      </div>
    {:else}
      <p class="song-title">Ready to play</p>
      <p class="song-artist">&nbsp;</p>
    {/if}

    <div class="controls">
      <button class="ctl" title="Previous (←)" onclick={onprev}>← Prev</button>
      <button class="ctl" title="Next (→)" onclick={onnext}>Next →</button>
      {#if song}
        <a
          class="ctl"
          href={`https://www.youtube.com/watch?v=${song.videoId}`}
          target="_blank"
          rel="noopener"
        >
          <span class="yt">▶</span> YouTube
        </a>
      {/if}
    </div>

    <p class="hint">
      If playback is blocked here, run <code>./serve.sh</code> (or use the YouTube button).
      Videos are chosen as the original / official or most-viewed correct version.
    </p>
  </div>
</div>
