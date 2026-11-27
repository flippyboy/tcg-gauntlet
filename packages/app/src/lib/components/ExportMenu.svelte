<script lang="ts">
  import { onMount } from "svelte";

  // The ways to take a deck elsewhere. Plain text carries the printing the deck
  // page shows on every line; MTGO and .dec have no set codes, and Arena prefers
  // Arena printings. A `<details>` element, so it opens without JavaScript; the
  // copy button needs JavaScript and is shown only with it. Print proxies is its
  // own button on the deck page.
  let {
    links,
    listText,
  }: {
    links: { text: string; mtgo: string; dec: string; mtga: string };
    listText: string;
  } = $props();

  let enhanced = $state(false);
  onMount(() => {
    enhanced = true;
  });
  let copyState = $state<"idle" | "copied" | "failed">("idle");

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(listText);
      copyState = "copied";
    } catch {
      copyState = "failed";
    }
  }
</script>

<details class="menu">
  <summary>Export</summary>
  <ul aria-label="Export options">
    {#if enhanced}
      <li>
        <button type="button" onclick={copy}
          >{copyState === "copied"
            ? "Copied"
            : copyState === "failed"
              ? "Copying was blocked"
              : "Copy list"}
          <small>Moxfield, endstep.cc, …</small></button
        >
      </li>
    {/if}
    <li>
      <a href={links.text} download>Plain text <small>.txt</small></a>
    </li>
    <li>
      <a href={links.mtgo} download>MTGO <small>.txt</small></a>
    </li>
    <li>
      <a href={links.dec} download
        >Cockatrice and Workstation <small>.dec</small></a
      >
    </li>
    <li><a href={links.mtga}>MTG Arena <small>copy text</small></a></li>
  </ul>
</details>

<style>
  .menu {
    position: relative;
    display: inline-block;
  }
  summary {
    list-style: none;
    cursor: pointer;
    padding: 0.4rem 0.9rem;
    border: 1px solid var(--accent);
    border-radius: 0.5rem;
    background: var(--accent);
    color: var(--accent-fg);
    font-weight: 600;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary::after {
    content: " ▾";
  }
  summary:focus-visible {
    outline: 2px solid var(--fg);
    outline-offset: 2px;
  }
  ul {
    position: absolute;
    z-index: 10;
    margin: 0.3rem 0 0;
    padding: 0.3rem;
    list-style: none;
    min-width: 17rem;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 0.6rem;
    box-shadow: 0 0.5rem 1.5rem var(--shadow);
  }
  a,
  button {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
    padding: 0.5rem 0.7rem;
    border: 0;
    border-radius: 0.4rem;
    background: none;
    color: var(--fg);
    font: inherit;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }
  a:hover,
  a:focus-visible,
  button:hover,
  button:focus-visible {
    background: var(--hover);
  }
  small {
    color: var(--muted);
  }
</style>
