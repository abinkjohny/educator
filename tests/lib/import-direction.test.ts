// @vitest-environment node
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const RULE = "no-restricted-imports";

async function lint(filePath: string, code: string): Promise<(string | null)[]> {
  const [result] = await new ESLint().lintText(code, { filePath });
  return result.messages.map((message) => message.ruleId);
}

describe("import direction", () => {
  it("rejects imports of interface code in lib, and nothing else", async () => {
    const button = 'import { Button } from "@/components/ui/button";\nexport default Button;\n';
    expect(await lint("lib/example.ts", button)).toEqual([RULE]);
    expect(await lint("components/example.tsx", button)).toEqual([]);

    for (const forbidden of ["@/app/sitemap", "../components/ui/button", "../../app/robots"]) {
      const code = `import x from "${forbidden}";\nexport default x;\n`;
      expect(await lint("lib/shell/example.ts", code), forbidden).toEqual([RULE]);
    }
    for (const allowed of ["@/lib/cn", "../navigation", "./parser", "@/lib/components"]) {
      const code = `import x from "${allowed}";\nexport default x;\n`;
      expect(await lint("lib/shell/example.ts", code), allowed).toEqual([]);
    }
  }, 30_000);
});
