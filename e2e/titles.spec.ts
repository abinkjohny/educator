import { expect, test } from "@playwright/test";
import { PAGES } from "@/lib/pages";
import { open } from "./open";
import { ROUTES } from "./routes";

const pathOf = (url: string) => new URL(url).pathname;

test("every page has its own title and description, and a canonical link", async ({
  request,
}) => {
  const heads = await Promise.all(
    ROUTES.map(async (route) => {
      const response = await request.get(route);
      const html = await response.text();
      const find = (pattern: RegExp) => html.match(pattern)?.[1] ?? "";
      const headers = response.headers();
      return {
        route,
        title: find(/<title>([^<]*)<\/title>/),
        description: find(/<meta name="description" content="([^"]*)"/),
        canonical: find(/<link rel="canonical" href="([^"]*)"/),
        heading: find(/<h1[^>]*>(.*?)<\/h1>/),
        // Part of a page can be prerendered. Then the rest is "postponed".
        prerendered: "x-nextjs-prerender" in headers && !("x-nextjs-postponed" in headers),
      };
    }),
  );

  expect(heads.filter((head) => !head.prerendered).map((head) => head.route)).toEqual([]);
  for (const key of ["title", "description"] as const) {
    const values = heads.map((head) => head[key]);
    expect(values).not.toContain("");
    expect(values.filter((value, index) => values.indexOf(value) !== index)).toEqual([]);
  }

  const canonicals = Object.fromEntries(
    PAGES.flatMap((entry) => (entry.hasPage ? [[entry.path, entry.canonical]] : [])),
  );
  for (const { route, canonical, heading } of heads) {
    expect(pathOf(canonical), `canonical link of ${route}`).toBe(canonicals[route]);
    // A page may only point to another one if both show the same lab.
    const target = heads.find((head) => head.route === pathOf(canonical));
    expect(heading, `heading of ${route}`).toBe(target?.heading);
  }
});

test("the title follows the learner from page to page", async ({ page }) => {
  await open(page, "/dsa");
  await expect(page).toHaveTitle("DSA · educator");
  await page.getByRole("main").getByRole("link", { name: "Merge Sort" }).click();
  await expect(page).toHaveTitle("Merge Sort · educator");
});

test("the sitemap lists each lab once", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, url]) => pathOf(url));
  const preferred = PAGES.flatMap((entry) => (entry.hasPage ? [entry.canonical] : []));
  expect(listed.sort()).toEqual([...new Set<string>(preferred)].sort());

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("/sitemap.xml");
});
