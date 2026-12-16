<script>
  import { tick } from "svelte";
  import { songs as allSongs, stats } from "./lib/catalog/index.js";
  import { filterSongs, sortSongs, groupSongs, emptyFilters, randomSong } from "./lib/catalog/filter.js";
  import { roles } from "./lib/catalog/taxonomy.js";
  import SongList from "./components/SongList.svelte";
  import Player from "./components/Player.svelte";
  import Lyrics from "./components/Lyrics.svelte";

  const isFile = location.protocol === "file:";
  const hash = location.hash.slice(1);
  const initialSong = allSongs.find(song => song.videoId === hash || song.id === hash);

  let filters = $state({...emptyFilters, roles: []});
  let sortBy = $state("views");
  let groupBy = $state("none");
  let selected = $state(initialSong ?? null);
  let songList = $state(null);

  const filtered = $derived(sortSongs(filterSongs(allSongs, filters), sortBy));
  const groups = $derived(groupSongs(filtered, groupBy));
  const roleCounts = $derived(Object.fromEntries(
    roles.map(role => [role.id, allSongs.filter(song => song.roles.includes(role.id)).length])
  ));

  async function play(song) {
    selected = song;
    history.replaceState(null, "", "#" + (song.videoId || song.id));

    await tick();
    document
      .querySelector(`.row[data-song-id="${song.id}"]`)
      ?.scrollIntoView({block: "nearest", behavior: "smooth"});

    if (window.matchMedia("(max-width:900px)").matches) {
      document
        .querySelector(".player-col")
        ?.scrollIntoView({behavior: "smooth", block: "start"});
    }
  }

  function step(direction) {
    if (!filtered.length) return;
    const index = filtered.findIndex(song => song.id === selected?.id);
    const nextIndex = index === -1
      ? (direction > 0 ? 0 : filtered.length - 1)
      : (index + direction + filtered.length) % filtered.length;
    play(filtered[nextIndex]);
  }

  function shuffle() {
    const song = randomSong(filtered);
    if (song) play(song);
  }

  function filterBy(facet, id) {
    if (facet === "roles") {
      filters.roles = [id];
    } else {
      filters[facet] = id;
    }
    if (window.matchMedia("(max-width:900px)").matches) {
      document.querySelector(".list-panel")?.scrollIntoView({behavior: "smooth", block: "start"});
    }
  }

  function handleKeydown(event) {
    if (event.target instanceof HTMLElement && event.target.matches("input, textarea, select")) return;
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
    if (event.key.toLowerCase() === "r") {
      shuffle();
      event.preventDefault();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="wrap">
  <header class="top">
    <h1>Chansons <span>françaises</span></h1>
    <p class="sub">
      <b>{stats.count}</b> chansons · <b>{stats.roles}</b> collections ·
      <b>{stats.eras}</b> époques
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
      groups={groups}
      total={allSongs.length}
      {roleCounts}
      selectedId={selected?.id ?? null}
      bind:filters
      bind:sortBy
      bind:groupBy
      onplay={play}
      onrandom={shuffle}
    />

    <div class="player-col">
      <Player song={selected} onprev={() => step(-1)} onnext={() => step(1)} onfilter={filterBy} />
      <Lyrics song={selected} />
    </div>
  </div>
</div>
