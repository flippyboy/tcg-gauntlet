<script lang="ts">
  import { mount, unmount } from "svelte";
  import CardPreview from "./CardPreview.svelte";

  // Primer HTML from `renderMarkdown` (raw HTML is off, so it is safe to insert).
  // Each `span.card-ref` it holds becomes a CardPreview once the page runs
  // JavaScript. Without JavaScript the card stays plain text.
  let { html }: { html: string } = $props();
  let root: HTMLDivElement | undefined = $state();

  $effect(() => {
    void html;
    if (root === undefined) return;
    const previews: ReturnType<typeof mount>[] = [];
    for (const el of root.querySelectorAll<HTMLElement>(
      "span.card-ref[data-image]",
    )) {
      const name = el.textContent ?? "";
      el.textContent = "";
      previews.push(
        mount(CardPreview, {
          target: el,
          props: {
            name,
            image: el.dataset["image"] ?? null,
            back: el.dataset["back"] ?? null,
          },
        }),
      );
    }
    return () => {
      for (const p of previews) void unmount(p);
    };
  });
</script>

<div bind:this={root}>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html html}
</div>
