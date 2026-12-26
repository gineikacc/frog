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
  let swapped = $state(readSwapColumns());
  let songList = $state(null);
  let mainCol = $state(null);
  let playerCol = $state(null);
  let lyricsCol = $state(null);

  function readSwapColumns() {
    try {
      // Lyrics next to the song list is the default; only an explicit "0" opts out.
      return localStorage.getItem("chansons.swapColumns") !== "0";
    } catch {
      return true;
    }
  }

  function toggleColumns() {
    swapped = !swapped;
    try {
      localStorage.setItem("chansons.swapColumns", swapped ? "1" : "0");
    } catch {}
  }

  const filtered = $derived(sortSongs(filterSongs(allSongs, filters), sortBy));
  const groups = $derived(groupSongs(filtered, groupBy));
  const roleCounts = $derived(Object.fromEntries(
    roles.map(role => [role.id, allSongs.filter(song => song.roles.includes(role.id)).length])
  ));

  function revealInList(id) {
    const scroller = document.querySelector(".song-scroll");
    if (!scroller || scroller.scrollHeight <= scroller.clientHeight) return;
    const row = scroller.querySelector(`.row[data-song-id="${CSS.escape(id)}"]`);
    if (!row) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const groupHead = scroller.querySelector(".group-head");
    const topInset = groupHead ? groupHead.getBoundingClientRect().height : 0;
    if (rowRect.top < scrollerRect.top + topInset) {
      scroller.scrollTop -= scrollerRect.top + topInset - rowRect.top;
    } else if (rowRect.bottom > scrollerRect.bottom) {
      scroller.scrollTop += rowRect.bottom - scrollerRect.bottom;
    }
  }

  async function play(song, { reveal = false } = {}) {
    const changed = selected?.id !== song.id;
    selected = song;
    history.replaceState(null, "", "#" + (song.videoId || song.id));

    // Only the details/lyrics pane scrolls; reset it so the new song starts at the top.
    // Never scroll the list or page on a direct click, so rows stay under the cursor.
    if (changed) {
      for (const pane of [mainCol, playerCol, lyricsCol]) {
        if (pane) pane.scrollTop = 0;
      }
    }

    if (reveal) {
      await tick();
      revealInList(song.id);
    }
  }

  function step(direction) {
    if (!filtered.length) return;
    const index = filtered.findIndex(song => song.id === selected?.id);
    const nextIndex = index === -1
      ? (direction > 0 ? 0 : filtered.length - 1)
      : (index + direction + filtered.length) % filtered.length;
    play(filtered[nextIndex], { reveal: true });
  }

  function shuffle() {
    const song = randomSong(filtered);
    if (song) play(song, { reveal: true });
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

  <div class="layout" class:swapped>
    <aside class="sidebar">
      <header class="top">
        <h1>Chansons <span>françaises</span></h1>
        <p class="sub">
          <b>{stats.count}</b> chansons · <b>{stats.roles}</b> collections ·
          <b>{stats.eras}</b> époques
        </p>
        <button
          class="swap-cols"
          type="button"
          title="Échanger les colonnes paroles et lecteur"
          onclick={toggleColumns}
        >
          <span aria-hidden="true">⇄</span>
          {swapped ? "Lecteur à gauche" : "Paroles à gauche"}
        </button>
      </header>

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
    </aside>

    <div class="main-col" bind:this={mainCol}>
      <div class="player-col" bind:this={playerCol}>
        <Player song={selected} onprev={() => step(-1)} onnext={() => step(1)} onfilter={filterBy} />
      </div>
      <div class="lyrics-col" bind:this={lyricsCol}>
        <Lyrics song={selected} />
      </div>
    </div>
  </div>
</div>
