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
  let layoutEl = $state(null);
  let mainCol = $state(null);
  let playerCol = $state(null);
  let lyricsCol = $state(null);
  let listWidth = $state(null);
  let lyricsWidth = $state(null);
  let drag = $state(null);

  const MIN_LIST = 240;
  const MIN_LYRICS = 220;
  const MIN_PLAYER = 320;
  const MIN_MAIN = 320;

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

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function isThreeCol() {
    return window.matchMedia("(min-width: 1260px)").matches;
  }

  function isDesktop() {
    return window.matchMedia("(min-width: 901px)").matches;
  }

  const layoutStyle = $derived(
    (listWidth != null ? `--list-w:${listWidth}px;` : "") +
    (lyricsWidth != null ? `--lyrics-w:${lyricsWidth}px;` : "")
  );

  function measureResizeBase() {
    const rect = layoutEl.getBoundingClientRect();
    const sidebar = layoutEl.querySelector(".sidebar");
    const lyricsPane = layoutEl.querySelector(".lyrics-col");
    const threeCol = isThreeCol();
    return {
      startList: sidebar?.getBoundingClientRect().width ?? 0,
      startLyrics: threeCol ? lyricsPane?.getBoundingClientRect().width ?? 0 : 0,
      layoutWidth: rect.width,
      threeCol,
      swapped
    };
  }

  function applyResize(resizer, dx, base) {
    const { startList, startLyrics, layoutWidth, threeCol, swapped: wasSwapped } = base;

    if (resizer === 1) {
      if (threeCol && wasSwapped) {
        const maxList = Math.max(MIN_LIST, layoutWidth - MIN_LYRICS - MIN_PLAYER);
        const nextList = clamp(startList + dx, MIN_LIST, maxList);
        const delta = nextList - startList;
        // Shrink/grow the adjacent lyrics pane first, then let the player absorb the rest.
        let nextLyrics = startLyrics - delta;
        if (delta > 0) nextLyrics = Math.max(MIN_LYRICS, nextLyrics);
        listWidth = Math.round(nextList);
        lyricsWidth = Math.round(nextLyrics);
      } else if (threeCol) {
        const maxList = Math.max(MIN_LIST, layoutWidth - startLyrics - MIN_PLAYER);
        listWidth = Math.round(clamp(startList + dx, MIN_LIST, maxList));
      } else {
        const maxList = Math.max(MIN_LIST, layoutWidth - MIN_MAIN);
        listWidth = Math.round(clamp(startList + dx, MIN_LIST, maxList));
      }
      return;
    }

    const maxLyrics = Math.max(MIN_LYRICS, layoutWidth - startList - MIN_PLAYER);
    const nextLyrics = wasSwapped ? startLyrics + dx : startLyrics - dx;
    lyricsWidth = Math.round(clamp(nextLyrics, MIN_LYRICS, maxLyrics));
  }

  function startResize(event, resizer) {
    if (event.button !== 0 || !event.isPrimary || !layoutEl) return;
    if (resizer === 2 && !isThreeCol()) return;
    drag = {
      resizer,
      pointerId: event.pointerId,
      startX: event.clientX,
      base: measureResizeBase()
    };
    event.preventDefault();
  }

  function moveResize(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    applyResize(drag.resizer, event.clientX - drag.startX, drag.base);
  }

  function endResize(event) {
    if (!drag) return;
    if (event?.pointerId != null && event.pointerId !== drag.pointerId) return;
    drag = null;
  }

  function nudgeResizer(event, resizer) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (!layoutEl || (resizer === 2 && !isThreeCol())) return;
    const step = event.shiftKey ? 40 : 10;
    applyResize(resizer, event.key === "ArrowRight" ? step : -step, measureResizeBase());
    event.preventDefault();
    event.stopPropagation();
  }

  function resetWidths() {
    listWidth = null;
    lyricsWidth = null;
  }

  // Keep custom widths within bounds when the window or breakpoint changes.
  function clampWidths() {
    if (!layoutEl || !isDesktop()) return;
    const layoutWidth = layoutEl.getBoundingClientRect().width;

    if (!isThreeCol()) {
      if (listWidth == null) return;
      const maxList = Math.max(MIN_LIST, layoutWidth - MIN_MAIN);
      const next = clamp(listWidth, MIN_LIST, maxList);
      if (Math.abs(next - listWidth) > 0.5) listWidth = Math.round(next);
      return;
    }

    if (listWidth == null && lyricsWidth == null) return;
    const sidebar = layoutEl.querySelector(".sidebar");
    const lyricsPane = layoutEl.querySelector(".lyrics-col");
    const effectiveList = listWidth ?? sidebar?.getBoundingClientRect().width ?? 0;
    const effectiveLyrics = lyricsWidth ?? lyricsPane?.getBoundingClientRect().width ?? 0;
    let nextList = clamp(effectiveList, MIN_LIST, layoutWidth);
    let nextLyrics = clamp(effectiveLyrics, MIN_LYRICS, layoutWidth);
    const maxTotal = Math.max(MIN_LIST + MIN_LYRICS, layoutWidth - MIN_PLAYER);

    if (nextList + nextLyrics > maxTotal) {
      const excess = nextList + nextLyrics - maxTotal;
      const cutLyrics = Math.min(excess, nextLyrics - MIN_LYRICS);
      nextLyrics -= cutLyrics;
      nextList = Math.max(MIN_LIST, nextList - (excess - cutLyrics));
    }

    if (Math.abs(nextList - effectiveList) > 0.5) listWidth = Math.round(nextList);
    if (Math.abs(nextLyrics - effectiveLyrics) > 0.5) lyricsWidth = Math.round(nextLyrics);
  }

  $effect(() => {
    const el = layoutEl;
    if (!el) return;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(clampWidths);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  });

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

<svelte:window
  onkeydown={handleKeydown}
  onpointermove={moveResize}
  onpointerup={endResize}
  onpointercancel={endResize}
/>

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

  <div
    class="layout"
    class:swapped
    class:resizing={drag != null}
    bind:this={layoutEl}
    style={layoutStyle}
  >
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

    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
    <div
      class="pane-resizer"
      class:active={drag?.resizer === 1}
      data-resizer="1"
      role="separator"
      aria-orientation="vertical"
      aria-label="Redimensionner la liste"
      title="Glisser pour redimensionner · double-clic pour réinitialiser"
      tabindex="0"
      onpointerdown={event => startResize(event, 1)}
      ondblclick={resetWidths}
      onkeydown={event => nudgeResizer(event, 1)}
    ></div>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
    <div
      class="pane-resizer"
      class:active={drag?.resizer === 2}
      data-resizer="2"
      role="separator"
      aria-orientation="vertical"
      aria-label="Redimensionner le lecteur et les paroles"
      title="Glisser pour redimensionner · double-clic pour réinitialiser"
      tabindex="0"
      onpointerdown={event => startResize(event, 2)}
      ondblclick={resetWidths}
      onkeydown={event => nudgeResizer(event, 2)}
    ></div>
  </div>
</div>
