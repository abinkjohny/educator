import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function parseTokens(filePath: string): Record<string, string> {
  const css = readFileSync(filePath, "utf8");
  const tokens: Record<string, string> = {};
  const regex = /(--ed-[a-z0-9-]+)\s*:\s*([^;]+);/g;
  let match: RegExpExecArray | null = regex.exec(css);
  while (match) {
    tokens[match[1]] = match[2].trim();
    match = regex.exec(css);
  }
  return tokens;
}

function parseScopedTokens(
  filePath: string,
  selectorPrefix: string,
): Record<string, string> {
  const css = readFileSync(filePath, "utf8");
  const start = css.indexOf(selectorPrefix);
  if (start === -1) {
    throw new Error(`Selector not found: ${selectorPrefix} in ${filePath}`);
  }
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  const block = css.slice(open + 1, close);
  const tokens: Record<string, string> = {};
  const regex = /(--ed-[a-z0-9-]+)\s*:\s*([^;]+);/g;
  let match: RegExpExecArray | null = regex.exec(block);
  while (match) {
    tokens[match[1]] = match[2].trim();
    match = regex.exec(block);
  }
  return tokens;
}

function luminance(hex: string): number {
  const clean = hex.replace("#", "");
  const rgb = [0, 2, 4].map((offset) => parseInt(clean.slice(offset, offset + 2), 16) / 255);
  const linear = rgb.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** The colour of a `percent` tint of `tint` painted over `base`. */
function mixHex(tint: string, base: string, percent: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) => channel(tint, i) * (percent / 100) + channel(base, i) * (1 - percent / 100))
    .map((value) => Math.round(value).toString(16).padStart(2, "0"))
    .join("")}`;
}

function collectFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...collectFiles(full));
    } else if (full.endsWith(".ts") || full.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

describe("design token architecture", () => {
  const lightTokens = parseTokens("styles/themes/light.css");
  const darkTokens = parseTokens("styles/themes/dark.css");

  it("maintains 1:1 token parity between light and dark themes", () => {
    expect(Object.keys(darkTokens).sort()).toEqual(Object.keys(lightTokens).sort());
  });

  it("defines all 11 visualization states in both light and dark modes", () => {
    const states = [
      "default",
      "current",
      "frontier",
      "visited",
      "path",
      "start",
      "goal",
      "wall",
      "conflict",
      "success",
      "failure",
    ];
    const vizLight = parseScopedTokens("styles/themes/visualization.css", ":root,");
    const vizDark = parseScopedTokens("styles/themes/visualization.css", '[data-theme="dark"]');

    for (const state of states) {
      for (const part of ["bg", "fg", "border"]) {
        const key = `--ed-viz-${state}-${part}`;
        expect(vizLight[key], `light missing ${key}`).toBeDefined();
        expect(vizDark[key], `dark missing ${key}`).toBeDefined();
      }
      expect(
        contrastRatio(vizLight[`--ed-viz-${state}-fg`], vizLight[`--ed-viz-${state}-bg`]),
        `light viz contrast failed for ${state}`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(vizDark[`--ed-viz-${state}-fg`], vizDark[`--ed-viz-${state}-bg`]),
        `dark viz contrast failed for ${state}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("meets WCAG AA contrast for light and dark semantic token pairs", () => {
    const textPairs: Array<[string, string]> = [
      ["--ed-foreground", "--ed-background"],
      ["--ed-foreground", "--ed-surface"],
      ["--ed-foreground-secondary", "--ed-surface"],
      ["--ed-muted", "--ed-background"],
      ["--ed-muted", "--ed-surface-muted"],
      ["--ed-primary-foreground", "--ed-primary"],
      ["--ed-primary-foreground", "--ed-primary-hover"],
      ["--ed-primary-text", "--ed-surface"],
      ["--ed-secondary-foreground", "--ed-secondary"],
      ["--ed-secondary-foreground", "--ed-secondary-hover"],
      ["--ed-accent-text", "--ed-surface"],
      ["--ed-success-text", "--ed-surface"],
      ["--ed-warning-text", "--ed-surface"],
      ["--ed-error-foreground", "--ed-error"],
      ["--ed-error-text", "--ed-surface"],
      ["--ed-info-text", "--ed-surface"],
      ["--ed-code-fg", "--ed-code-bg"],
    ];

    const uiPairs: Array<[string, string]> = [
      ["--ed-border-strong", "--ed-surface"],
      ["--ed-focus-ring", "--ed-background"],
    ];

    for (const [name, tokens] of [
      ["light", lightTokens],
      ["dark", darkTokens],
    ] as const) {
      for (const [fg, bg] of textPairs) {
        expect(
          contrastRatio(tokens[fg], tokens[bg]),
          `${name}: ${fg} on ${bg}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      for (const [fg, bg] of uiPairs) {
        expect(
          contrastRatio(tokens[fg], tokens[bg]),
          `${name}: ${fg} on ${bg}`,
        ).toBeGreaterThanOrEqual(3.0);
      }
    }
  });

  it("keeps every text colour readable on every surface in both themes", () => {
    const names = Object.keys(lightTokens);
    const texts = [
      "--ed-foreground",
      "--ed-foreground-secondary",
      "--ed-muted",
      ...names.filter((name) => name.endsWith("-text")),
    ];
    const surfaces = [
      "--ed-background",
      ...names.filter((name) => name.startsWith("--ed-surface") || name.endsWith("-subtle")),
    ];
    expect(texts).toHaveLength(9);
    expect(surfaces).toHaveLength(10);

    const tooLow = Object.entries({ light: lightTokens, dark: darkTokens }).flatMap(
      ([theme, tokens]) =>
        texts.flatMap((fg) =>
          surfaces
            .map((bg) => ({ bg, ratio: contrastRatio(tokens[fg], tokens[bg]) }))
            .filter(({ ratio }) => ratio < 4.5)
            .map(({ bg, ratio }) => `${theme}: ${fg} on ${bg} is ${ratio.toFixed(2)}`),
        ),
    );
    expect(tooLow).toEqual([]);
  });

  it("keeps labels readable on the lines and dots of visualization patterns", () => {
    const file = "styles/themes/visualization.css";
    const css = readFileSync(file, "utf8");
    const patterns = [
      ...css.matchAll(/color-mix\(in srgb, var\((--ed-viz-(\w+)-\w+)\) (\d+)%, transparent\)/g),
    ];
    expect(new Set(patterns.map((match) => match[2]))).toEqual(
      new Set(["wall", "visited", "conflict"]),
    );
    for (const [theme, selector] of [
      ["light", ":root,"],
      ["dark", '[data-theme="dark"]'],
    ]) {
      const tokens = parseScopedTokens(file, selector);
      for (const [, tint, state, percent] of patterns) {
        const line = mixHex(tokens[tint], tokens[`--ed-viz-${state}-bg`], Number(percent));
        expect(
          contrastRatio(tokens[`--ed-viz-${state}-fg`], line),
          `${theme}: ${state} label on its pattern`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  // Fading text lowers its contrast below what the token pairs above promise.
  // Disabled controls are exempt from WCAG contrast.
  it("does not fade content with opacity utilities", () => {
    const decorative = ["components/labs/smps/optimization/tsp-canvas.tsx: opacity-70"];
    const faded = collectFiles("components").flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/(?<![\w:-])opacity-\d+/g)].map(
        (match) => `${file}: ${match[0]}`,
      ),
    );
    expect(faded).toEqual(decorative);
  });

  it("avoids hard-coded hex colours in UI components", () => {
    const hexRegex = /#[0-9a-fA-F]{3,8}\b/;
    for (const file of collectFiles("components")) {
      const content = readFileSync(file, "utf8");
      expect(content, `${file} contains hard-coded hex colour`).not.toMatch(hexRegex);
    }
  });

  it("has no token that nothing uses", () => {
    const read = (folder: string, pattern: RegExp) =>
      readdirSync(folder, { recursive: true, encoding: "utf8" })
        .filter((file) => pattern.test(file))
        .map((file) => readFileSync(join(folder, file), "utf8"))
        .join("\n");
    const globals = readFileSync("app/globals.css", "utf8");
    const code = read("app", /\.tsx$/) + read("components", /\.tsx?$/) + read("lib", /\.ts$/);

    // `--color-muted: var(--ed-muted);` lets a class such as `text-muted` use the token.
    const classNames = new Map<string, string>();
    const styles = (globals + read("styles", /\.css$/)).replace(
      /--(?:color|font|radius|shadow)-([\w-]+): var\((--ed-[\w-]+)\);/g,
      (_, name: string, token: string) => {
        classNames.set(token, name);
        return "";
      },
    );
    const defined = new Set(styles.match(/--ed-[\w-]+(?=\s*:)/g));
    expect(defined.size).toBeGreaterThan(80);

    const unused = [...defined].filter((token) => {
      if (`${styles}${code}`.includes(`var(${token})`)) return false;
      const name = classNames.get(token);
      return !name || !new RegExp(`[a-z]-${name}(?![\\w-])`).test(code);
    });
    expect(unused).toEqual([]);
  });
});
