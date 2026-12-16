<script>
  import { roles, eras, genres, themes, levels, regions } from "../lib/catalog/taxonomy.js";
  import { groupOptions, sortOptions } from "../lib/catalog/filter.js";
  import { labelsFor } from "../lib/catalog/index.js";
  import { fmtViews } from "../lib/format.js";

  let {
    songs = [],
    groups = [],
    total = 0,
    roleCounts = {},
    selectedId = null,
    filters = $bindable(),
    sortBy = $bindable("views"),
    groupBy = $bindable("none"),
    onplay,
    onrandom
  } = $props();

  let searchEl = $state(null);

  const themeGroups = themes.reduce((groups, theme) => {
    const name = theme.group ?? "Autres";
    (groups[name] ??= []).push(theme);
    return groups;
  }, {});

  function handleSearchKeydown(event) {
    if (event.key === "Enter" && songs.length) {
      onplay(songs[0]);
      event.preventDefault();
    }
    if (event.key === "Escape") {
      filters.query = "";
    }
  }

  function toggleRole(id) {
    filters.roles = filters.roles.includes(id)
      ? filters.roles.filter(role => role !== id)
      : [...filters.roles, id];
  }

  function clearAll() {
    filters.query = "";
    filters.roles = [];
    filters.era = "";
    filters.genre = "";
    filters.theme = "";
    filters.level = "";
    filters.region = "";
  }

  const activeChips = $derived.by(() => {
    const chips = [];
    for (const role of filters.roles) {
      chips.push({ key: `roles-${role}`, facet: "roles", id: role, label: labelsFor("roles", [role])[0] });
    }
    for (const facet of ["era", "genre", "theme", "level", "region"]) {
      const id = filters[facet];
      if (!id) continue;
      const map = { era: "era", genre: "genres", theme: "themes", level: "level", region: "region" };
      chips.push({ key: `${facet}-${id}`, facet, id, label: labelsFor(map[facet], [id])[0] });
    }
    return chips;
  });

  function removeFilter(facet, id) {
    if (facet === "roles") {
      filters.roles = filters.roles.filter(role => role !== id);
    } else {
      filters[facet] = "";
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
        bind:value={filters.query}
        type="search"
        placeholder="Titre, artiste, thème, rôle…"
        autocomplete="off"
        onkeydown={handleSearchKeydown}
      >
    </label>
    <span class="count">
      {songs.length === total ? `${total} titres` : `${songs.length} / ${total}`}
    </span>
  </div>

  <div class="filters">
    <div class="chips" role="group" aria-label="Collections">
      {#each roles as role (role.id)}
        <button
          class="chip"
          class:active={filters.roles.includes(role.id)}
          aria-pressed={filters.roles.includes(role.id)}
          title={role.description}
          onclick={() => toggleRole(role.id)}
        >
          {role.label}
          {#if roleCounts[role.id]}<span class="chip-count">{roleCounts[role.id]}</span>{/if}
        </button>
      {/each}
    </div>

    <div class="selects">
      <label>
        <span>Époque</span>
        <select bind:value={filters.era}>
          <option value="">Toutes</option>
          {#each eras as era (era.id)}<option value={era.id}>{era.label}</option>{/each}
        </select>
      </label>

      <label>
        <span>Genre</span>
        <select bind:value={filters.genre}>
          <option value="">Tous</option>
          {#each genres as genre (genre.id)}<option value={genre.id}>{genre.label}</option>{/each}
        </select>
      </label>

      <label>
        <span>Thème</span>
        <select bind:value={filters.theme}>
          <option value="">Tous</option>
          {#each Object.entries(themeGroups) as [name, items] (name)}
            <optgroup label={name}>
              {#each items as theme (theme.id)}<option value={theme.id}>{theme.label}</option>{/each}
            </optgroup>
          {/each}
        </select>
      </label>

      <label>
        <span>Niveau</span>
        <select bind:value={filters.level}>
          <option value="">Tous</option>
          {#each levels as level (level.id)}<option value={level.id}>{level.label}</option>{/each}
        </select>
      </label>

      <label>
        <span>Région</span>
        <select bind:value={filters.region}>
          <option value="">Toutes</option>
          {#each regions as region (region.id)}<option value={region.id}>{region.label}</option>{/each}
        </select>
      </label>

      <label>
        <span>Trier</span>
        <select bind:value={sortBy}>
          {#each sortOptions as option (option.id)}<option value={option.id}>{option.label}</option>{/each}
        </select>
      </label>

      <label>
        <span>Grouper</span>
        <select bind:value={groupBy}>
          {#each groupOptions as option (option.id)}<option value={option.id}>{option.label}</option>{/each}
        </select>
      </label>
    </div>

    <div class="filter-foot">
      <span>
        {#if activeChips.length}
          {activeChips.length} filtre{activeChips.length > 1 ? "s" : ""} actif{activeChips.length > 1 ? "s" : ""}
        {:else}
          Toutes les chansons
        {/if}
      </span>
      <div class="filter-actions">
        {#if activeChips.length}
          <button class="clear" onclick={clearAll}>Tout effacer</button>
        {/if}
        <button class="shuffle" onclick={onrandom}>Au hasard</button>
      </div>
    </div>

    {#if activeChips.length}
      <div class="active-filters" aria-label="Filtres actifs">
        {#each activeChips as chip (chip.key)}
          <button
            class="active-filter"
            title="Retirer ce filtre"
            onclick={() => removeFilter(chip.facet, chip.id)}
          >
            {chip.label}<span aria-hidden="true">×</span>
          </button>
        {/each}
      </div>
    {/if}
  </div>

  {#if songs.length === 0}
    <div class="empty">
      Aucune chanson ne correspond.
      <button class="link" onclick={clearAll}>Réinitialiser les filtres</button>
    </div>
  {:else}
    <div class="song-scroll">
    {#each groups as group (group.key)}
      {#if group.label}
        <div class="group-head">
          <span>{group.label}</span>
          <span class="group-count">{group.songs.length}</span>
        </div>
      {/if}
      <ol class="songs">
        {#each group.songs as song (song.id)}
          <li>
            <button
              class="row"
              class:active={song.id === selectedId}
              data-song-id={song.id}
              aria-label={`Play ${song.title} by ${song.artist}`}
              aria-current={song.id === selectedId ? "true" : undefined}
              onclick={() => onplay(song)}
            >
              <span class="num">{song.n}</span>
              <span class="thumb">
                {#if song.videoId}
                  <img
                    loading="lazy"
                    decoding="async"
                    src={`https://i.ytimg.com/vi/${song.videoId}/mqdefault.jpg`}
                    alt=""
                    width="52"
                    height="39"
                    onerror={event => event.currentTarget.remove()}
                  >
                {/if}
              </span>
              <span class="info">
                <span class="t">{song.title}</span>
                <span class="a">
                  {song.artist}
                  <span class="dot">·</span>
                  <span class="role-tag">{labelsFor("roles", [song.roles[0]])[0]}</span>
                </span>
              </span>
              <span class="row-meta">
                <span class="yr">{song.year}</span>
                {#if song.views}
                  <span class="views" title={`${song.views.toLocaleString("fr-FR")} vues`}>
                    {fmtViews(song.views)}
                  </span>
                {/if}
              </span>
            </button>
          </li>
        {/each}
      </ol>
    {/each}
    </div>
  {/if}
</section>
