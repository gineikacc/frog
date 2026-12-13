<script>
  import { tick } from "svelte";
  import { songs as allSongs } from "./lib/songs.js";
  import { fmtViews } from "./lib/format.js";
  import SongList from "./components/SongList.svelte";
  import Player from "./components/Player.svelte";
  import Lyrics from "./components/Lyrics.svelte";

  const isFile = location.protocol === "file:";
  const initialSong = allSongs.find(song => song.videoId === location.hash.slice(1));

  let query = $state("");
  let selected = $state(initialSong ?? null);
  let songList = $state(null);

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allSongs;
    return allSongs.filter(song =>
      `${song.title} ${song.artist} ${song.year}`.toLowerCase().includes(q)
    );
  });

  const totalViews = $derived(
    fmtViews(allSongs.reduce((sum, song) => sum + song.views, 0))
  );

  async function play(song) {
    selected = song;
    history.replaceState(null, "", "#" + song.videoId);

    await tick();
    document
      .querySelector(`.row[data-video-id="${song.videoId}"]`)
      ?.scrollIntoView({block: "nearest", behavior: "smooth"});

    if (window.matchMedia("(max-width:900px)").matches) {
      document
        .querySelector(".player-col")
        ?.scrollIntoView({behavior: "smooth", block: "start"});
    }
  }

  function step(direction) {
    if (!filtered.length) return;
    const index = filtered.findIndex(song => song.videoId === selected?.videoId);
    const nextIndex = index === -1
      ? (direction > 0 ? 0 : filtered.length - 1)
      : (index + direction + filtered.length) % filtered.length;
    play(filtered[nextIndex]);
  }

  function handleKeydown(event) {
    if (event.target instanceof HTMLElement && event.target.matches("input, textarea")) return;
    if (event.key === "ArrowRight") {
      step(1);
      event.preventDefault();
    }
    if (event.key === "ArrowLeft") {
      step(-1);
      event.preventDefault();
    }
    if (event.key === "/") {
      songList?.focusSearch();
      event.preventDefault();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="wrap">
  <header class="top">
    <h1>Chansons <span>françaises</span></h1>
    <p class="sub">
      <b>{allSongs.length}</b> songs · click a track to play the video and read the lyrics
      · {totalViews} total views
    </p>
  </header>

  {#if isFile}
    <div class="file-warning">
      <strong>Lecteur vidéo bloqué en mode fichier.</strong>
      <span>
        YouTube refuse les iframes depuis <code>file://</code>. Lancez
        <code>./serve.sh</code> puis ouvrez
        <a href="http://localhost:8000/index.html">http://localhost:8000</a>.
      </span>
    </div>
  {/if}

  <div class="layout">
    <SongList
      bind:this={songList}
      songs={filtered}
      total={allSongs.length}
      selectedVideoId={selected?.videoId ?? null}
      bind:query
      onplay={play}
    />

    <div class="player-col">
      <Player song={selected} onprev={() => step(-1)} onnext={() => step(1)} />
      <Lyrics song={selected} />
    </div>
  </div>
</div>
