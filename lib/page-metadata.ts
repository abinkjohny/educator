import type { Metadata } from "next";
import { PAGES, type PageEntry } from "@/lib/pages";
import { SITE_TITLE } from "@/lib/site";

const MAX_DESCRIPTION_LENGTH = 200;

/** Keeps as many whole sentences as fit, and always the first one. */
function shorten(text: string): string {
  const [first, ...rest] = text.match(/.+?[.!?](?=\s|$)/g) ?? [text];
  let short = first;
  for (const sentence of rest) {
    if (short.length + sentence.length > MAX_DESCRIPTION_LENGTH) break;
    short += sentence;
  }
  return short;
}

/** The label, with its group added when another page has the same label. */
function titleOf(entry: PageEntry): string {
  const isShared = PAGES.some((other) => other !== entry && other.label === entry.label);
  const group = PAGES.find((other) => other.path === entry.parent);
  return isShared && group ? `${entry.label} (${group.label})` : entry.label;
}

/** Title, description, and canonical link of a page. An unknown address only gets a title. */
export function pageMetadata(path: string): Metadata {
  const entry = PAGES.find((candidate) => candidate.path === path);
  if (!entry?.hasPage) return { title: "Page not found" };
  return {
    title: path === "/" ? { absolute: SITE_TITLE } : titleOf(entry),
    description: shorten(entry.description),
    alternates: { canonical: entry.canonical },
  };
}
