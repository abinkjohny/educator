import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LabStudyTabs, type LabStudyTabsProps } from "@/components/labs/lab-study-tabs";
import { LearningModeProvider } from "@/components/learning/learning-mode-provider";
import { BUBBLE_SORT_METADATA } from "@/lib/algorithms/dsa/bubble-sort";

function tabNames(props: Partial<LabStudyTabsProps>): (string | null)[] {
  const { unmount } = render(
    <LearningModeProvider>
      <LabStudyTabs metadata={BUBBLE_SORT_METADATA} pythonFile="bubble-sort.py" {...props} />
    </LearningModeProvider>,
  );
  const names = screen.getAllByRole("tab").map((tab) => tab.textContent);
  unmount();
  return names;
}

describe("study tabs", () => {
  it("shows the tabs that a lab has, always in the same order", () => {
    expect(tabNames({ complexity: { label: "Complexity", content: "O(n²)" } })).toEqual([
      "Everyday vs Exam",
      "Worked Example",
      "Complexity",
      "Python Template",
      "Practice Quiz",
    ]);
    expect(tabNames({ hide: ["worked-example"] })).toEqual([
      "Everyday vs Exam",
      "Python Template",
      "Practice Quiz",
    ]);
  });

  it("is the only place where a lab gets its tabs from", () => {
    const labs = ["dsa", "daa", "smps"].flatMap((track) => {
      const root = join(process.cwd(), "components/labs", track);
      return readdirSync(root, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".tsx"))
        .map((file) => join(root, file));
    });
    expect(labs.length).toBeGreaterThan(20);

    const sources = labs.map((file) => ({ file, source: readFileSync(file, "utf8") }));
    const ownTabs = sources.filter(({ source }) => /ui\/tabs"|role="tab(list|panel)?"/.test(source));
    expect(ownTabs.map(({ file }) => file)).toEqual([]);

    const withTabs = sources.filter(({ source }) => source.includes("<LabStudyTabs"));
    expect(withTabs).toHaveLength(8);
  });
});
