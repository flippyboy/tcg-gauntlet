<script lang="ts">
  import type { GroupView } from "#lib/view-types";
  import CardGroup from "./CardGroup.svelte";

  // The main deck and the sideboard. With room for three columns, the main deck
  // takes the first two and the sideboard has the third to itself. With one or
  // two columns, the sideboard comes below the main deck.
  let {
    groups,
    mainCount = null,
    sideboardCount = null,
    showPrintings = true,
  }: {
    groups: { main: GroupView[]; sideboard: GroupView[] };
    mainCount?: number | null;
    sideboardCount?: number | null;
    showPrintings?: boolean;
  } = $props();
</script>

<div class="decklist">
  <div class="layout">
    <section class="main" aria-labelledby="main-h">
      <h2 id="main-h">
        Main deck
        {#if mainCount !== null}<span class="count">{mainCount}</span>{/if}
      </h2>
      <div class="groups">
        {#each groups.main as group, i (i)}
          <CardGroup {group} {showPrintings} />
        {/each}
      </div>
    </section>

    {#if groups.sideboard.length > 0}
      <section class="side" aria-labelledby="side-h">
        <h2 id="side-h">
          Sideboard
          {#if sideboardCount !== null}<span class="count"
              >{sideboardCount}</span
            >{/if}
        </h2>
        <div class="groups">
          {#each groups.sideboard as group, i (i)}
            <CardGroup {group} {showPrintings} heading={false} />
          {/each}
        </div>
      </section>
    {/if}
  </div>
</div>

<style>
  .decklist {
    container-type: inline-size;
  }
  .count {
    color: var(--muted);
    font-weight: 500;
    font-size: 1rem;
  }
  .groups {
    display: grid;
    gap: 0 2rem;
    align-items: start;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  }
  /* Three 17rem columns and two 2rem gaps. */
  @container (min-width: 55rem) {
    .layout {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0 2rem;
      align-items: start;
    }
    .main {
      grid-column: span 2;
    }
    .main .groups {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .side .groups {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
