import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { open } from "./open";
import { ROUTES } from "./routes";

/** Breadcrumbs that leave the header or run into the buttons on its right. */
function crumbsOutsideHeader(page: Page) {
  return page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("listitem")
    .evaluateAll((items) =>
      items
        .filter((item) => {
          const header = item.closest("header")!;
          const { bottom } = header.getBoundingClientRect();
          const { left } = header.lastElementChild!.getBoundingClientRect();
          const box = item.getBoundingClientRect();
          return box.top < 0 || box.bottom > bottom || box.right > left;
        })
        .map((item) => item.textContent),
    );
}

test.describe("layout", () => {
  for (const route of ROUTES) {
    test(route, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });

      await page.setViewportSize({ width: 320, height: 800 });
      await open(page, route);
      for (const width of [320, 390, 768, 1024, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(pageWidth, `page width in a ${width} px window`).toBeLessThanOrEqual(width);
        expect(await crumbsOutsideHeader(page), `crumbs in a ${width} px window`).toEqual([]);
        // Settings also has the switch as a preference.
        await expect(
          page.getByRole("radiogroup", { name: "Explanation depth" }).filter({ visible: true }),
          `mode switches in a ${width} px window`,
        ).toHaveCount(route === "/settings" ? 2 : 1);
      }
      const links = await page
        .locator('a[href^="/"]')
        .evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).pathname));
      expect(links.filter((link) => !ROUTES.includes(link)), "links to missing pages").toEqual([]);
      expect(errors).toEqual([]);
    });
  }
});

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`accessibility, ${colorScheme} theme`, () => {
    // Without reduced motion, colours can be measured halfway through a transition.
    test.use({ colorScheme, contextOptions: { reducedMotion: "reduce" } });

    for (const route of ROUTES) {
      test(route, async ({ page }) => {
        await open(page, route);
        // Halfway through a trace, a lab shows more of its states than at the start.
        for (const scrubber of await page.getByRole("slider", { name: "Trace step scrubber" }).all()) {
          await scrubber.fill(String(Math.floor(Number(await scrubber.getAttribute("max")) / 2)));
        }

        const { violations } = await new AxeBuilder({ page })
          .options({ rules: { "label-content-name-mismatch": { enabled: true } } })
          .analyze();
        const serious = violations
          .filter(
            ({ id, impact }) =>
              impact === "critical" || impact === "serious" || id === "heading-order",
          )
          .flatMap(({ id, nodes }) =>
            nodes.map((node) => `${id}: ${node.target.join(" ")} (${node.failureSummary})`),
          );
        expect(serious).toEqual([]);
      });
    }
  });
}
