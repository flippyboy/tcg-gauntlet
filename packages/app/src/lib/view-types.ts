// The plain data shapes that pages and components share. No server code is imported
// here, so client components can use them.

export interface CardRow {
  count: number;
  name: string;
  set: string | null;
  number: string | null;
  /** Scryfall's `small` and `normal` image URLs for the page, or null. */
  small: string | null;
  normal: string | null;
  /** The `normal` image of the back face (transform and modal DFCs), or null. */
  normalBack: string | null;
  known: boolean;
}

/** The `normal` images of a card named in a primer. */
export interface CardImage {
  normal: string;
  /** The back face of a double-faced card, or null. */
  back: string | null;
}

export interface GroupView {
  name: string;
  count: number;
  cards: CardRow[];
}

export interface ViolationView {
  code: string;
  severity: string;
  line: number | null;
  message: string;
  suggestion: string | null;
}

/** One row of a deck's history. */
export interface VersionView {
  seq: number;
  commit: string;
  short: string;
  commitUrl: string;
  author: string;
  date: string;
  subject: string;
  /** A, M, D or R: the git status of the deck file in this commit. */
  status: string;
  changed: ("txt" | "md")[];
}
