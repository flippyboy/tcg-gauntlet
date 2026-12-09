// Markdown for primers and gauntlet descriptions: raw HTML off, links limited to
// http(s), mailto and anchors, no images, external links with rel="noopener nofollow".
// Primers can also name a card as `[[Card Name]]`: the page shows its image on hover.
import MarkdownIt from "markdown-it";
import type { CardImage } from "../view-types.js";

const md = new MarkdownIt({ html: false, linkify: true });

const SAFE = /^(https?:|mailto:|#)/i;
md.validateLink = (url: string): boolean => SAFE.test(url.trim());

// Images inside primers are not allowed: the tokens are removed.
md.core.ruler.push("strip_images", (state) => {
  for (const block of state.tokens) {
    if (block.type !== "inline" || block.children === null) continue;
    const kept = [];
    for (const t of block.children) if (t.type !== "image") kept.push(t);
    block.children = kept;
  }
  return true;
});

// External links get rel and no target.
md.core.ruler.push("external_rel", (state) => {
  for (const block of state.tokens) {
    if (block.type !== "inline" || block.children === null) continue;
    for (const t of block.children) {
      if (t.type !== "link_open") continue;
      const href = String(t.attrGet("href") ?? "");
      if (!href.startsWith("#")) t.attrSet("rel", "noopener nofollow");
    }
  }
  return true;
});

/** Finds the image of a card named in a primer. Null when there is none. */
export type CardImageResolver = (name: string) => CardImage | null;

const MAX_CARD_REF = 150;

// `[[Card Name]]`, outside links and code. It runs only when the caller passes a
// resolver; otherwise the brackets stay as text.
md.inline.ruler.before("link", "card_ref", (state, silent) => {
  const resolve = (state.env as { cardImage?: CardImageResolver }).cardImage;
  if (resolve === undefined || state.linkLevel > 0) return false;
  const { src, pos, posMax } = state;
  if (src.charCodeAt(pos) !== 0x5b || src.charCodeAt(pos + 1) !== 0x5b)
    return false;
  const end = src.indexOf("]]", pos + 2);
  if (end < 0 || end + 2 > posMax) return false;
  const raw = src.slice(pos + 2, end);
  const name = raw.trim();
  if (name === "" || name.length > MAX_CARD_REF || /[[\]\n]/.test(raw))
    return false;
  if (!silent) {
    const t = state.push("card_ref", "", 0);
    t.content = name;
    t.meta = { image: resolve(name) };
  }
  state.pos = end + 2;
  return true;
});

// A card with an image is a `span.card-ref` that the page turns into a preview. A
// card without one is its name as plain text.
md.renderer.rules["card_ref"] = (tokens, idx): string => {
  const t = tokens[idx];
  if (t === undefined) return "";
  const esc = md.utils.escapeHtml;
  const img = (t.meta as { image: CardImage | null }).image;
  if (img === null) return esc(t.content);
  const back = img.back === null ? "" : ` data-back="${esc(img.back)}"`;
  return `<span class="card-ref" data-image="${esc(img.normal)}"${back}>${esc(t.content)}</span>`;
};

/**
 * Renders untrusted Markdown to HTML. With `cardImage`, `[[Card Name]]` becomes a
 * card reference.
 */
export function renderMarkdown(
  text: string,
  cardImage?: CardImageResolver,
): string {
  return md.render(text, cardImage === undefined ? {} : { cardImage });
}
