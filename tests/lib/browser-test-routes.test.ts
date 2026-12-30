import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ROUTES } from "@/e2e/routes";

/** `(app)/dsa/[algorithm]/page.tsx` becomes `/dsa/[algorithm]`. */
function pagePatterns(): string[] {
  return readdirSync("app", { recursive: true, encoding: "utf8" })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => /(^|\/)page\.tsx$/.test(file))
    .map((file) => `/${file.replace(/\([^)]+\)\//g, "").replace(/\/?page\.tsx$/, "")}`);
}

describe("browser test routes", () => {
  it("cover every page in the app directory, without repeats", () => {
    const patterns = pagePatterns();
    expect(patterns).toContain("/dsa/[algorithm]");

    const missing = patterns.filter((pattern) => {
      const matcher = new RegExp(`^${pattern.replace(/\[[^\]]+\]/g, "[^/]+")}$`);
      return !ROUTES.some((route) => matcher.test(route));
    });
    expect(missing).toEqual([]);
    expect(new Set(ROUTES).size).toBe(ROUTES.length);
  });
});
