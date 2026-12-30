import { expect, test, type Page } from "@playwright/test";
import { open } from "./open";

function playback(page: Page) {
  const controls = page.getByRole("region", { name: "Bubble Sort playback controls" });
  return {
    speed: controls.getByRole("combobox", { name: "Playback speed" }),
    step: controls.getByRole("slider", { name: "Trace step scrubber" }),
    button: (name: string) => controls.getByRole("button", { name }),
  };
}

test("plays a trace to its last step", async ({ page }) => {
  await open(page, "/dsa/bubble-sort");
  const { speed, step, button } = playback(page);
  const lastStep = (await step.getAttribute("max")) ?? "";
  expect(Number(lastStep)).toBeGreaterThan(10);

  await speed.selectOption("4");
  await button("Play playback").click();

  await expect(step).toHaveValue(lastStep, { timeout: 20_000 });
  await expect(button("Replay playback")).toBeVisible();
});

test("keeps a shell file intact until it is edited, then saves the edit", async ({ page }) => {
  await open(page, "/shell");
  const editor = page.getByRole("textbox", { name: "Edit /home/student/welcome.txt" });
  const save = page.getByRole("button", { name: "Save file" });
  const lastResult = page.getByRole("log", { name: "Terminal output" }).locator("pre").last();
  const run = async (command: string) => {
    const input = page.getByRole("textbox", { name: "Shell command input" });
    await input.fill(command);
    await input.press("Enter");
  };

  const original = await editor.inputValue();
  expect(original).toContain("Welcome to the Educator");
  // Saving an unedited file once emptied it, so there must be nothing to save.
  await expect(save).toBeDisabled();
  await run("cat welcome.txt");
  await expect(lastResult).toHaveText(original.trim());

  await editor.fill(`${original}My own line`);
  await save.click();
  await run("cat welcome.txt");
  await expect(lastResult).toHaveText(`${original}My own line`);
});

test("steps a lab with Tab and Space alone", async ({ page }) => {
  await open(page, "/dsa/bubble-sort");
  const { step, button } = playback(page);
  const next = button("Next step");
  const nextHasFocus = () => next.evaluate((element) => element === document.activeElement);
  for (let presses = 0; presses < 100 && !(await nextHasFocus()); presses += 1) {
    await page.keyboard.press("Tab");
  }
  await expect(next).toBeFocused();

  for (const expected of ["1", "2"]) {
    await page.keyboard.press("Space");
    await expect(step).toHaveValue(expected);
  }
  // Space belongs to the focused button, so it must not start playback too.
  await expect(button("Play playback")).toBeVisible();
});

test("reloads in the chosen dark theme without a light flash", async ({ page }) => {
  await open(page, "/dashboard");
  const background = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await background();
  await page.getByRole("radio", { name: "Dark" }).click();
  await expect.poll(background).not.toBe(light);
  const dark = await background();

  // Records the background in every frame, starting before the page is parsed.
  await page.addInitScript(() => {
    const frames: string[] = [];
    Object.assign(window, { backgroundFrames: frames });
    const record = () => {
      if (document.body) {
        frames.push(getComputedStyle(document.documentElement).backgroundColor);
      }
      requestAnimationFrame(record);
    };
    requestAnimationFrame(record);
  });
  await open(page, "/dashboard");
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();

  const frames = await page.evaluate(
    () => (window as unknown as { backgroundFrames: string[] }).backgroundFrames,
  );
  expect(frames.length).toBeGreaterThan(0);
  expect([...new Set(frames)]).toEqual([dark]);
});

for (const width of [1280, 390]) {
  test(`keeps TSP cities under the pointer at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, "/smps/optimization/tsp/nearest-neighbor");
    const map = page.getByRole("img", { name: /^TSP city map/ });
    const cityCentre = async (label: string) => {
      const city = map.locator("g").filter({ hasText: new RegExp(`^${label}$`) });
      const box = await city.locator("circle").last().boundingBox();
      if (!box) throw new Error(`City ${label} is not on the map`);
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };
    const expectCityAt = async (label: string, x: number, y: number) => {
      await expect
        .poll(async () => {
          const centre = await cityCentre(label);
          return Math.max(Math.abs(centre.x - x), Math.abs(centre.y - y));
        })
        .toBeLessThan(1);
    };

    // City F is near the right edge, where the pointer and the city once drifted apart.
    await map.scrollIntoViewIfNeeded();
    const start = await cityCentre("F");
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    for (const [dx, dy] of [[4, 0], [-30, 25]]) {
      await page.mouse.move(start.x + dx, start.y + dy);
      await expectCityAt("F", start.x + dx, start.y + dy);
    }
    await page.mouse.up();

    await page.getByRole("button", { name: "Click to add" }).click();
    await map.scrollIntoViewIfNeeded();
    const box = await map.boundingBox();
    if (!box) throw new Error("The map is not visible");
    const x = box.x + box.width / 2 + box.height * 0.35;
    const y = box.y + box.height / 2;
    await page.mouse.click(x, y);
    await expectCityAt("I", x, y);
  });
}
