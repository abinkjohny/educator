// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const files = ["app", "components", "lib"].flatMap((folder) =>
  readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => `${folder}/${file}`),
);

/** Every text in the source code: strings, templates, and text between tags, but no comments. */
const texts = files.flatMap((file) => {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node) || ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      found.push(`${file}:${line}: ${node.text}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
});

describe("texts that learners can see", () => {
  it("finds the texts", () => {
    expect(texts.length).toBeGreaterThan(5000);
    expect(texts.some((text) => text.endsWith("Page not found"))).toBe(true);
  });

  it("contain no asterisks for emphasis, because nothing turns them into italics", () => {
    // Names such as A*, IDA*, and AO* are fine, and so are products such as n*m.
    expect(texts.filter((text) => /(?<![\w*)])\*[A-Za-z][^*\n]*\*(?![\w*(])/.test(text))).toEqual(
      [],
    );
  });

  it("contain no milestone codes", () => {
    expect(texts.filter((text) => /\bM\d{1,2}(\.\d)?\b/.test(text))).toEqual([]);
  });
});
