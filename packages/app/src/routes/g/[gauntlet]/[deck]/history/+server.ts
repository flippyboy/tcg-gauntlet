import { redirect } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

// History is a tab of the deck page now. Old links land on that tab.
export const GET: RequestHandler = ({ params }) => {
  redirect(
    308,
    `/g/${encodeURIComponent(params.gauntlet)}/${encodeURIComponent(params.deck)}?tab=history`,
  );
};
