import { describe, expect, it } from "vitest";
import { githubLinks } from "../src/lib/server/github-links.js";
import { renderMarkdown } from "../src/lib/server/markdown.js";
import type { CardImage } from "../src/lib/view-types.js";

describe("markdown", () => {
  it("escapes raw HTML", () => {
    const html = renderMarkdown("<script>alert(1)</script>");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("drops javascript: links", () => {
    const html = renderMarkdown(
      "[x](javascript:alert(1)) and [d](data:text/html;base64,AAAA)",
    );
    expect(html).not.toContain("href");
  });

  it("removes images", () => {
    const html = renderMarkdown("![alt](https://example.com/a.png) text");
    expect(html).not.toContain("<img");
    expect(html).toContain("text");
  });

  it("keeps anchors, mailto and http links, with rel on external ones", () => {
    const html = renderMarkdown(
      "[a](#top) [m](mailto:a@b.c) [e](https://example.com/x)",
    );
    expect(html).toContain('<a href="#top">');
    expect(html).toContain('href="mailto:a@b.c"');
    expect(html).toMatch(
      /<a href="https:\/\/example.com\/x" rel="noopener nofollow">/,
    );
    expect(html).not.toContain("target");
  });

  it("links bare URLs", () => {
    expect(renderMarkdown("see https://example.com/y")).toContain(
      'rel="noopener nofollow"',
    );
  });

  describe("card references", () => {
    const img = (name: string): CardImage | null =>
      name === "Nope"
        ? null
        : { normal: `n/${name}`, back: name === "Dfc" ? "b/Dfc" : null };

    it("turns [[name]] into a card-ref span", () => {
      expect(renderMarkdown("Cast [[Bolt]] and [[Dfc]].", img)).toBe(
        '<p>Cast <span class="card-ref" data-image="n/Bolt">Bolt</span> and ' +
          '<span class="card-ref" data-image="n/Dfc" data-back="b/Dfc">Dfc</span>.</p>\n',
      );
    });

    it("writes a card without an image as plain text", () => {
      expect(renderMarkdown("[[Nope]]", img)).toBe("<p>Nope</p>\n");
    });

    it("escapes the name and the URLs", () => {
      const html = renderMarkdown('[[<b>"x"</b>]]', (n) => ({
        normal: `"${n}`,
        back: null,
      }));
      expect(html).not.toContain("<b>");
      expect(html).toContain('data-image="&quot;&lt;b&gt;');
    });

    it("leaves code, escaped and broken brackets alone", () => {
      const html = renderMarkdown(
        "`[[Bolt]]` \\[[Bolt]] [[Bolt] [[\nBolt]] [[ ]]",
        img,
      );
      expect(html).not.toContain("card-ref");
    });

    it("never puts a card reference inside a link", () => {
      // markdown-it reads `[[...]]` in link text as a nested link and drops the link.
      const html = renderMarkdown("[x [[Bolt]]](#a) [y](#b)", img);
      expect(html).not.toMatch(/<a [^>]*>[^<]*<span/);
      expect(html).toContain('<a href="#b">y</a>');
    });

    it("keeps the brackets without a resolver", () => {
      expect(renderMarkdown("[[Bolt]]")).toBe("<p>[[Bolt]]</p>\n");
    });
  });
});

describe("github links", () => {
  const l = githubLinks({
    repoWebUrl: "https://github.com/o/r",
    branch: "feat/x",
  });
  it("builds edit, new, commit and blob URLs", () => {
    expect(l.edit("my gauntlet/déck.txt")).toBe(
      "https://github.com/o/r/edit/feat/x/my%20gauntlet/d%C3%A9ck.txt",
    );
    expect(l.newFile("g")).toBe("https://github.com/o/r/new/feat/x/g");
    expect(l.commit("abc")).toBe("https://github.com/o/r/commit/abc");
    expect(l.blob("g/a.txt")).toBe(
      "https://github.com/o/r/blob/feat/x/g/a.txt",
    );
  });
  it("uses the configured URL as the base in test mode", () => {
    const t = githubLinks({ repoWebUrl: "file:///tmp/repo", branch: "main" });
    expect(t.edit("g/a.txt")).toBe("file:///tmp/repo/edit/main/g/a.txt");
  });
});
