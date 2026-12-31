import { expect, test, type Page } from "@playwright/test";
import { open } from "./open";

const sidebar = (page: Page) => page.locator("[data-app-sidebar]");
const scrollTop = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

test("the sidebar stays in view on a long page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 420 });
  await open(page, "/practice");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(1000);

  await expect(sidebar(page).getByRole("link", { name: "Dashboard" })).toBeInViewport({ ratio: 1 });
  // The window is too short for the whole list, so the list scrolls by itself.
  const settings = sidebar(page).getByRole("link", { name: "Settings" });
  await expect(settings).not.toBeInViewport();
  const before = await scrollTop(page);
  await settings.focus();
  await expect(settings).toBeInViewport({ ratio: 1 });
  expect(await scrollTop(page)).toBe(before);
});

test("a collapsed sidebar stays collapsed after a reload, without a jump", async ({ page }) => {
  await open(page, "/dashboard");
  await sidebar(page).getByRole("button", { name: "Collapse sidebar" }).click();
  await expect(sidebar(page)).toHaveCSS("width", "64px");

  // Records the width in every frame, starting before the page is parsed.
  await page.addInitScript(() => {
    const widths: number[] = [];
    Object.assign(window, { sidebarWidths: widths });
    const record = () => {
      const element = document.querySelector("[data-app-sidebar]");
      if (element) widths.push(Math.round(element.getBoundingClientRect().width));
      requestAnimationFrame(record);
    };
    requestAnimationFrame(record);
  });
  await open(page, "/practice");
  await expect(sidebar(page).getByRole("button", { name: "Expand sidebar" })).toBeVisible();
  const widths = await page.evaluate(
    () => (window as unknown as { sidebarWidths: number[] }).sidebarWidths,
  );
  expect([...new Set(widths)]).toEqual([64]);
  await expect(sidebar(page).getByRole("link", { name: "Practice" })).toBeVisible();

  // The menu on small screens is not affected.
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.getByRole("dialog").getByText("Flashcards")).toBeInViewport();
});

test("the menu keeps focus and scrolling to itself until it closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, "/practice");
  const menuButton = page.getByRole("button", { name: "Open navigation menu" });
  const menu = page.getByRole("dialog", { name: "Navigation menu" });

  await menuButton.press("Enter");
  await expect(menu).toBeVisible();
  // One full round and more. Between rounds, focus passes through the browser's own controls.
  const focused = new Set<string>();
  for (let presses = 0; presses < 40; presses += 1) {
    await page.keyboard.press("Tab");
    focused.add(
      await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return "browser";
        return element.closest("dialog") ? "menu" : `page: ${element.outerHTML.slice(0, 80)}`;
      }),
    );
  }
  expect([...focused].filter((place) => place.startsWith("page"))).toEqual([]);
  expect(focused).toContain("menu");

  await page.mouse.move(370, 400);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);
  expect(await scrollTop(page)).toBe(0);

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(menuButton).toBeFocused();

  await menuButton.click();
  await page.mouse.click(370, 400);
  await expect(menu).toBeHidden();
});

test("the menu closes when the window becomes wide enough for the sidebar", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.getByRole("dialog", { name: "Navigation menu" })).toBeVisible();

  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(page.getByRole("dialog", { name: "Navigation menu" })).toBeHidden();
  // The page can be used again.
  await sidebar(page).getByRole("link", { name: "Settings" }).click();
  await expect(page).toHaveURL("/settings");
});

test("breadcrumbs lead back up to each level that has a page", async ({ page }) => {
  await open(page, "/smps/optimization/local-search/random-restart");
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  // The longest path of all fits on one line here.
  await expect(breadcrumb.getByRole("listitem")).toHaveText([
    "AI: SMPS/",
    "Optimization/",
    "Local Search/",
    "Random-Restart Hill Climbing",
  ]);
  const { height } = (await breadcrumb.boundingBox())!;
  expect(height).toBeLessThan(30);

  await breadcrumb.getByRole("link", { name: "Optimization" }).click();
  await expect(page).toHaveURL("/smps/optimization");
  await breadcrumb.getByRole("link", { name: "AI: SMPS" }).click();
  await expect(page).toHaveURL("/smps");
  await expect(breadcrumb).toBeHidden();
});

test("on a small phone, the first breadcrumbs move into a menu", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, "/smps/optimization/local-search/random-restart");
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  const more = breadcrumb.getByRole("button", { name: "Show the levels above" });
  const optimization = breadcrumb.getByRole("link", { name: "Optimization" });
  await expect(breadcrumb.getByText("Local Search")).toBeVisible();
  await expect(optimization).toBeHidden();

  await more.press("Enter");
  await expect(optimization).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Tab");
  await expect(breadcrumb.getByRole("link", { name: "AI: SMPS" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(optimization).toBeHidden();
  await expect(more).toBeFocused();

  await more.click();
  await optimization.click();
  await expect(page).toHaveURL("/smps/optimization");
});
