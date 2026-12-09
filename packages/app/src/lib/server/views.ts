// View models: plain data the pages receive (never the engine's full objects).
import type {
  CardLookup,
  PrintingRef,
  ResolvedDeck,
  TypeGroup,
  Violation,
} from "@tcg-gauntlet/engine";
import { groupByType } from "@tcg-gauntlet/engine";
import type {
  CardImage,
  CardRow,
  GroupView,
  ViolationView,
} from "../view-types.js";
import type { CardImageResolver } from "./markdown.js";

export type { CardRow, GroupView, ViolationView };

const IMG = "https://cards.scryfall.io";

export const scryfallUrl = (
  size: "small" | "normal",
  id: string,
  face: "front" | "back" = "front",
): string => `${IMG}/${size}/${face}/${id.charAt(0)}/${id.charAt(1)}/${id}.jpg`;

function groupView(g: TypeGroup): GroupView {
  return {
    name: g.name,
    count: g.entries.reduce((n, e) => n + e.count, 0),
    cards: g.entries.map((e) => {
      const id = e.printing?.scryfallId ?? null;
      const back = id !== null && e.printing?.hasBackFace === true;
      return {
        count: e.count,
        name: e.card?.name ?? e.line.rawName,
        set: e.printing?.set ?? null,
        number: e.printing?.number ?? null,
        small: id === null ? null : scryfallUrl("small", id),
        normal: id === null ? null : scryfallUrl("normal", id),
        normalBack: back ? scryfallUrl("normal", id, "back") : null,
        known: e.card !== null,
      };
    }),
  };
}

export function groupsOf(deck: ResolvedDeck): {
  main: GroupView[];
  sideboard: GroupView[];
} {
  const g = groupByType(deck.entries);
  return { main: g.main.map(groupView), sideboard: g.sideboard.map(groupView) };
}

/**
 * Images for the cards a primer names. A card in the deck shows the printing the
 * deck list shows (the first line that has one); any other card shows its default
 * printing in the deck's format. Names are matched the way deck lines are.
 */
export function primerCardImages(
  deck: ResolvedDeck,
  lookup: CardLookup,
): CardImageResolver {
  const inDeck = new Map<string, PrintingRef>();
  for (const e of deck.entries) {
    if (e.card === null || e.printing?.scryfallId == null) continue;
    if (!inDeck.has(e.card.name)) inDeck.set(e.card.name, e.printing);
  }
  return (name: string): CardImage | null => {
    const card = lookup.findCard(name);
    if (card === null) return null;
    const p =
      inDeck.get(card.name) ?? lookup.defaultPrinting(deck.formatKey, card);
    const id = p?.scryfallId ?? null;
    if (p == null || id === null) return null;
    return {
      normal: scryfallUrl("normal", id),
      back: p.hasBackFace ? scryfallUrl("normal", id, "back") : null,
    };
  };
}

export const viewOfGroups = (g: {
  main: TypeGroup[];
  sideboard: TypeGroup[];
}): {
  main: GroupView[];
  sideboard: GroupView[];
} => ({ main: g.main.map(groupView), sideboard: g.sideboard.map(groupView) });

export const violationViews = (vs: readonly Violation[]): ViolationView[] =>
  vs.map((v) => ({
    code: v.code,
    severity: v.severity,
    line: v.line ?? null,
    message: v.message,
    suggestion: v.suggestion ?? null,
  }));

/** `filename*=UTF-8''...` per RFC 6266 and RFC 5987. */
export function contentDisposition(filename: string): string {
  const enc = encodeURIComponent(filename).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `attachment; filename*=UTF-8''${enc}`;
}

/** A file name without path separators or control characters. */
export const safeFileName = (name: string): string =>
  // eslint-disable-next-line no-control-regex
  name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim() || "deck";
