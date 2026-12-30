import type { Page } from "@playwright/test";

/** Opens a page and waits until React handles its events, so no click is lost. */
export async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await page.waitForFunction(() => {
    const button = [...document.querySelectorAll("button")].at(-1);
    return Object.keys(button ?? {}).some((key) => key.startsWith("__reactProps"));
  });
}
