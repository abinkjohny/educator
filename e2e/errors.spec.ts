import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { open } from "./open";

const UNKNOWN = {
  "a lab that doesn't exist": "/dsa/unknown",
  "a level without a page": "/smps/advanced/csp",
  "no route at all": "/unknown",
};

for (const [kind, path] of Object.entries(UNKNOWN)) {
  test(`an unknown address answers 404 and keeps the sidebar: ${kind}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);

    await expect(page).toHaveTitle("Page not found · educator");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);

    await page.locator("[data-app-sidebar]").getByRole("link", { name: "Glossary" }).click();
    await expect(page).toHaveURL("/glossary");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Computer Science Glossary");
  });
}

test("a crashed lab can start again, and the other pages keep working", async ({ page }) => {
  const logged: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") logged.push(message.text());
  });
  await open(page, "/daa/complexity");
  const crash = async () => {
    await page.evaluate(() => {
      Math.log10 = () => {
        throw new Error("Planted crash");
      };
    });
    await page.getByRole("button", { name: "n = 50" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Something went wrong");
  };
  await page.evaluate(() => Object.assign(window, { realLog10: Math.log10 }));
  const repair = () =>
    page.evaluate(() => {
      Math.log10 = (window as unknown as { realLog10: typeof Math.log10 }).realLog10;
    });

  await crash();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  expect(logged).toEqual([expect.stringContaining("Planted crash")]);
  await repair();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Asymptotic Complexity");
  await expect(page.getByText("Ops at n = 16")).toBeVisible();

  await crash();
  await page.locator("[data-app-sidebar]").getByRole("link", { name: "Glossary" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Computer Science Glossary");
});
