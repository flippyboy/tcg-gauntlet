import { error } from "@sveltejs/kit";
import { requireDeck } from "#lib/server/app-state";
import { contentDisposition, safeFileName } from "#lib/server/views";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = ({ params }) => {
  const { d } = requireDeck(params.gauntlet, params.deck);
  let text: string;
  let suffix: string;
  if (params.kind === "text") {
    text = d.exports.text;
    suffix = "-list.txt";
  } else if (params.kind === "mtgo") {
    text = d.exports.mtgo;
    suffix = ".txt";
  } else if (params.kind === "dec") {
    text = d.exports.dec;
    suffix = ".dec";
  } else {
    error(404, "Unknown export");
  }
  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": contentDisposition(
        `${safeFileName(d.name)}${suffix}`,
      ),
    },
  });
};
