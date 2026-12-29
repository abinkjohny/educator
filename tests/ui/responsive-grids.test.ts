import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIRECTORIES = ["components/labs", "components/engine", "components/shell", "app/(app)"];

function classStringsWithBreakpointColumns(): string[] {
  return DIRECTORIES.flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx"))
      .flatMap((file) => {
        const source = readFileSync(join(dir, file), "utf8");
        const matches = source.match(/"[^"\n]*\b(?:sm|md|lg|xl):grid-cols-[^"\n]*"/g) ?? [];
        return matches.map((classes) => `${file}: ${classes}`);
      }),
  );
}

describe("responsive grids", () => {
  // Without a base column, a grid is as wide as its widest child on phones
  // and the whole page scrolls sideways.
  it("set a base column wherever they set columns at a breakpoint", () => {
    const grids = classStringsWithBreakpointColumns();
    expect(grids.length).toBeGreaterThan(20);
    expect(grids.filter((classes) => !/[ "]grid-cols-/.test(classes))).toEqual([]);
  });
});
