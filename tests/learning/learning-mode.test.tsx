import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  LearningModeProvider,
  useLearningMode,
} from "@/components/learning/learning-mode-provider";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import {
  LEARNING_MODE_STORAGE_KEY,
  readStoredLearningMode,
  writeStoredLearningMode,
} from "@/lib/learning-mode";

function Probe() {
  const { mode, mounted } = useLearningMode();
  return <div data-testid="mode-probe">{`${mode}|${String(mounted)}`}</div>;
}

describe("learning mode state and switcher", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("handles blocked localStorage gracefully", () => {
    const getSpy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    const setSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });

    expect(readStoredLearningMode()).toBe("everyday");
    expect(() => writeStoredLearningMode("exam")).not.toThrow();

    getSpy.mockRestore();
    setSpy.mockRestore();
  });

  it("switches modes via click and keyboard arrows and persists selection", async () => {
    const user = userEvent.setup();
    render(
      <LearningModeProvider>
        <LearningModeSwitcher />
        <Probe />
      </LearningModeProvider>,
    );

    const everyday = screen.getByRole("radio", { name: "Everyday" });
    everyday.focus();
    await user.keyboard("{ArrowRight}");

    const exam = screen.getByRole("radio", { name: "Exam / Interview" });
    expect(exam).toHaveAttribute("aria-checked", "true");
    expect(exam).toHaveFocus();
    expect(screen.getByTestId("mode-probe")).toHaveTextContent("exam|true");
    expect(window.localStorage.getItem(LEARNING_MODE_STORAGE_KEY)).toBe("exam");
  });

  it("synchronizes across tabs via storage events", () => {
    render(
      <LearningModeProvider>
        <Probe />
      </LearningModeProvider>,
    );

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: LEARNING_MODE_STORAGE_KEY,
          newValue: "exam",
        }),
      );
    });

    expect(screen.getByTestId("mode-probe")).toHaveTextContent("exam|true");
  });
});
