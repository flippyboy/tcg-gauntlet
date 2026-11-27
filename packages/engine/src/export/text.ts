import type { ExportResult, ResolvedDeck } from "../types.js";
import { type ExportLine, exportSections } from "./common.js";

/**
 * Plain text with printings, the list format that Moxfield, Archidekt and most
 * deck sites read: `N Name (SET) num` lines, then an empty line, a `Sideboard`
 * line and the sideboard. Every line uses the resolved printing, the one the
 * deck page shows: the line's own set code, or else the gauntlet's default
 * printing. A card with no printing is written without a set code. Split cards
 * are written `A // B`. LF after every line.
 */
export function exportText(deck: ResolvedDeck): ExportResult {
  const { main, sideboard } = exportSections(deck, "mtga", true);
  const line = (l: ExportLine): string =>
    l.set === null
      ? `${l.count} ${l.name}`
      : `${l.count} ${l.name} (${l.set}) ${l.number ?? ""}`.trimEnd();
  const out = main.map(line);
  if (sideboard.length > 0) out.push("", "Sideboard", ...sideboard.map(line));
  return { text: out.map((l) => `${l}\n`).join(""), warnings: [] };
}
