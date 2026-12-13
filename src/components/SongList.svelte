<script>
  let {
    songs = [],
    total = 0,
    selectedVideoId = null,
    query = $bindable(""),
    onplay
  } = $props();

  let searchEl = $state(null);

  function handleSearchKeydown(event) {
    if (event.key === "Enter" && songs.length) {
      onplay(songs[0]);
      event.preventDefault();
    }
    if (event.key === "Escape") {
      query = "";
    }
  }

  export function focusSearch() {
    searchEl?.focus();
  }
</script>

<section class="list-panel" aria-label="Song list">
  <div class="list-head">
    <label class="search">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
      </svg>
      <input
        id="search"
        bind:this={searchEl}
        bind:value={query}
        type="search"
        placeholder="Filter by title, artist or year…"
        autocomplete="off"
        onkeydown={handleSearchKeydown}
      >
    </label>
    <span class="count">
      {songs.length === total ? `${total} tracks` : `${songs.length} of ${total}`}
    </span>
  </div>

  <ol class="songs">
    {#each songs as song (song.videoId)}
      <li>
        <button
          class="row"
          class:active={song.videoId === selectedVideoId}
          data-video-id={song.videoId}
          aria-label={`Play ${song.title} by ${song.artist}`}
          aria-current={song.videoId === selectedVideoId ? "true" : undefined}
          onclick={() => onplay(song)}
        >
          <span class="num">{song.n}</span>
          <span class="thumb">
            <img
              loading="lazy"
              decoding="async"
              src={`https://i.ytimg.com/vi/${song.videoId}/mqdefault.jpg`}
              alt=""
              width="52"
              height="39"
              onerror={event => event.currentTarget.remove()}
            >
          </span>
          <span class="info">
            <span class="t">{song.title}</span>
            <span class="a">{song.artist}</span>
          </span>
          <span class="yr">{song.year}</span>
        </button>
      </li>
    {/each}
  </ol>

  {#if songs.length === 0}
    <div class="empty">No matching song.</div>
  {/if}
</section>
