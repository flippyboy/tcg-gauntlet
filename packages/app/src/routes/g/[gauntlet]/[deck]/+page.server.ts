import { requireDeck } from "#lib/server/app-state";
import { getConfig } from "#lib/server/config";
import { githubLinks } from "#lib/server/github-links";
import { getHistory } from "#lib/server/sync";
import type { VersionView } from "#lib/view-types";
import { viewOfGroups, violationViews } from "#lib/server/views";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ params, url }) => {
  const { snap, g, d } = requireDeck(params.gauntlet, params.deck);
  const config = getConfig();
  const links = githubLinks(config);
  // The History tab. Its versions are read only when that tab is shown; null
  // while the history is still being built.
  const tab = url.searchParams.get("tab") === "history" ? "history" : "deck";
  const history = tab === "history" ? getHistory() : null;
  const versions: VersionView[] | null =
    history === null
      ? null
      : history.versions(d.currentPath, config.historyMaxVersions).map((v) => ({
          seq: v.seq,
          commit: v.commitSha,
          short: v.commitSha.slice(0, 7),
          commitUrl: links.commit(v.commitSha),
          author: v.authorName,
          date: v.authorDate,
          subject: v.subject,
          status: v.status,
          changed: v.changed,
        }));
  const base = `/g/${encodeURIComponent(g.folder)}/${encodeURIComponent(d.name)}`;
  const fm = d.parsed.frontMatter;
  return {
    gauntlet: { folder: g.folder, name: g.name },
    name: d.name,
    displayName: d.displayName,
    meta: {
      author: fm.author ?? null,
      archetype: fm.archetype ?? null,
      description: fm.description ?? null,
      tags: fm.tags ?? [],
      source: fm.source ?? null,
      lastUpdated: d.lastUpdated?.authorDate ?? null,
    },
    formatName: g.formatName,
    legality: {
      valid: d.valid,
      errorCount: d.errorCount,
      warningCount: d.warningCount,
      mtgjsonVersion: snap.mtgjson.version,
      mtgjsonDate: snap.mtgjson.date,
      violations: violationViews(d.violations),
    },
    groups: viewOfGroups(d.grouping),
    mainCount: d.mainCount,
    sideboardCount: d.sideboardCount,
    primerHtml: d.primerHtml,
    listText: d.exports.text,
    tab,
    history: { versions, limit: config.historyMaxVersions },
    links: {
      base,
      text: `${base}/export/text`,
      mtgo: `${base}/export/mtgo`,
      dec: `${base}/export/dec`,
      mtga: `${base}/export/mtga`,
      proxies: `${base}/proxies`,
      history: `${base}?tab=history`,
      edit: links.edit(d.path),
      editPrimer: links.edit(d.primerPath ?? `${g.folder}/${d.name}.md`),
    },
  };
};
