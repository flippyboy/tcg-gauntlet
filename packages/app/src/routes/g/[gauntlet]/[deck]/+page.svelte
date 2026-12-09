<script lang="ts">
  import Breadcrumb from "#lib/components/Breadcrumb.svelte";
  import DeckList from "#lib/components/DeckList.svelte";
  import ExportMenu from "#lib/components/ExportMenu.svelte";
  import HistoryList from "#lib/components/HistoryList.svelte";
  import LegalityBadge from "#lib/components/LegalityBadge.svelte";
  import PrimerHtml from "#lib/components/PrimerHtml.svelte";
  import { formatDate } from "#lib/format";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<svelte:head
  ><title
    >{data.tab === "history"
      ? `History of ${data.displayName}`
      : data.displayName}</title
  ></svelte:head
>

<Breadcrumb
  items={[
    { label: "Gauntlets", href: "/" },
    {
      label: data.gauntlet.name,
      href: `/g/${encodeURIComponent(data.gauntlet.folder)}`,
    },
    { label: data.displayName },
  ]}
/>

<h1>{data.displayName}</h1>

<div class="actions">
  <ExportMenu links={data.links} listText={data.listText} />
  <a class="button secondary" href={data.links.proxies}>Print proxies</a>
  <a
    class="button secondary"
    href={data.links.edit}
    target="_blank"
    rel="noopener noreferrer">Edit on GitHub</a
  >
</div>

<nav class="tabs" aria-label="Deck views">
  <a
    href={data.links.base}
    aria-current={data.tab === "deck" ? "page" : undefined}
    data-sveltekit-noscroll>Deck</a
  >
  <a
    href={data.links.history}
    aria-current={data.tab === "history" ? "page" : undefined}
    data-sveltekit-noscroll>History</a
  >
</nav>

{#if data.tab === "history"}
  {#if data.history.versions === null}
    <p>The history is still being prepared. Try again in a minute.</p>
  {:else}
    <HistoryList
      versions={data.history.versions}
      limit={data.history.limit}
      base={data.links.base}
    />
  {/if}
{:else}
  <LegalityBadge
    valid={data.legality.valid}
    errorCount={data.legality.errorCount}
    warningCount={data.legality.warningCount}
    violations={data.legality.violations}
    mtgjsonVersion={data.legality.mtgjsonVersion}
    mtgjsonDate={data.legality.mtgjsonDate}
  />

  <dl class="meta">
    {#if data.formatName}<div>
        <dt>Format</dt>
        <dd>{data.formatName}</dd>
      </div>{/if}
    {#if data.meta.author}<div>
        <dt>Author</dt>
        <dd>{data.meta.author}</dd>
      </div>{/if}
    {#if data.meta.archetype}<div>
        <dt>Archetype</dt>
        <dd>{data.meta.archetype}</dd>
      </div>{/if}
    {#if data.meta.tags.length > 0}<div>
        <dt>Tags</dt>
        <dd>{data.meta.tags.join(", ")}</dd>
      </div>{/if}
    {#if data.meta.source}<div>
        <dt>Source</dt>
        <dd>{data.meta.source}</dd>
      </div>{/if}
    {#if data.meta.lastUpdated}<div>
        <dt>Updated</dt>
        <dd>
          <time datetime={data.meta.lastUpdated}
            >{formatDate(data.meta.lastUpdated)}</time
          >
        </dd>
      </div>{/if}
  </dl>
  {#if data.meta.description}<p>{data.meta.description}</p>{/if}

  <DeckList
    groups={data.groups}
    mainCount={data.mainCount}
    sideboardCount={data.sideboardCount}
  />

  {#if data.primerHtml}
    <section aria-labelledby="primer-h">
      <h2 id="primer-h">Primer</h2>
      <!-- Rendered by markdown-it with raw HTML turned off. -->
      <div class="prose primer">
        <PrimerHtml html={data.primerHtml} />
      </div>
    </section>
  {/if}
{/if}

<style>
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: 1.25rem;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 2rem;
    margin: 1.25rem 0 0.75rem;
  }
  .meta div {
    min-width: 0;
  }
  dt {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
  }
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .tabs {
    display: flex;
    gap: 0.25rem;
    margin: 0 0 1.25rem;
    border-bottom: 1px solid var(--border);
  }
  .tabs a {
    padding: 0.45rem 0.9rem;
    margin-bottom: -1px;
    border-bottom: 2px solid transparent;
    color: var(--muted);
    text-decoration: none;
    font-weight: 600;
  }
  .tabs a:hover {
    color: var(--fg);
  }
  .tabs a[aria-current="page"] {
    color: var(--fg);
    border-bottom-color: var(--accent);
  }
  .primer {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    padding: 0.5rem 1.25rem 1rem;
    overflow-wrap: anywhere;
  }
  .primer :global(img) {
    max-width: 100%;
  }
</style>
