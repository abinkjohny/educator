import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { PageHref } from "@/lib/navigation";
import { PAGES } from "@/lib/pages";
import {
  FLASHCARDS,
  GLOSSARY_TERMS,
  PEN_AND_PAPER_EXAMPLES,
  REVISION_MATRIX,
} from "@/lib/prep";

interface PageModule {
  generateStaticParams?: () => Record<string, string>[];
}

/** Real addresses, read from the app folder and each lab's `generateStaticParams`. */
async function realAddresses(): Promise<string[]> {
  const files = readdirSync("app", { recursive: true, encoding: "utf8" })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => /(^|\/)page\.tsx$/.test(file));

  const addresses = await Promise.all(
    files.map(async (file) => {
      const pattern = `/${file.replace(/\([^)]+\)\//g, "").replace(/\/?page\.tsx$/, "")}`;
      if (!pattern.includes("[")) return [pattern];
      const page: PageModule = await import(/* @vite-ignore */ `/app/${file}`);
      return (page.generateStaticParams?.() ?? []).map((params) =>
        pattern.replace(/\[([^\]]+)\]/g, (_, name: string) => params[name]),
      );
    }),
  );
  return addresses.flat();
}

const pagePaths: string[] = PAGES.filter((entry) => entry.hasPage).map((entry) => entry.path);
const oneLevelUp = (path: string) => path.slice(0, path.lastIndexOf("/")) || null;

describe("page list", () => {
  it("has an entry for every page, and a page for every entry", async () => {
    const real = await realAddresses();
    expect(real).toContain("/dsa/bubble-sort");
    expect([...pagePaths].sort()).toEqual([...real].sort());
  });

  it("marks exactly the address levels that have no page", () => {
    const levels = new Set<string>();
    for (const path of pagePaths) {
      for (let level = oneLevelUp(path); level; level = oneLevelUp(level)) levels.add(level);
    }
    const withoutPage = [...levels].filter((level) => !pagePaths.includes(level));
    const marked = PAGES.filter((entry) => !entry.hasPage).map((entry) => entry.path);
    expect([...marked].sort()).toEqual(withoutPage.sort());
  });

  it("describes every entry and lists the level above it", () => {
    const paths: string[] = PAGES.map((entry) => entry.path);
    for (const { path, label, description, parent } of PAGES) {
      expect(label.trim(), path).not.toBe("");
      expect(description.trim(), path).not.toBe("");
      if (parent) expect(paths, path).toContain(parent);
    }
  });
});

describe("links", () => {
  it("from revision material open a real page", () => {
    const items = [...FLASHCARDS, ...GLOSSARY_TERMS, ...PEN_AND_PAPER_EXAMPLES, ...REVISION_MATRIX];
    expect(items.map((item) => item.labHref).filter((href) => !pagePaths.includes(href))).toEqual([]);
  });

  it("with a typo fail type checking", () => {
    // @ts-expect-error An unknown page. Turning `typedRoutes` off makes this comment an error.
    const page: PageHref = "/flashcard";
    // @ts-expect-error An unknown lab.
    const lab: PageHref = "/dsa/bubble-srot";
    expect(pagePaths).not.toContain(page);
    expect(pagePaths).not.toContain(lab);
  });
});
