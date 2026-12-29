import { afterEach, describe, expect, it } from "vitest";
import { canUseShortcut } from "@/lib/keyboard";

function press(html: string, key: string, init: KeyboardEventInit = {}): boolean {
  document.body.innerHTML = html;
  let allowed = false;
  const listener = (event: KeyboardEvent) => {
    allowed = canUseShortcut(event);
  };
  document.addEventListener("keydown", listener, { once: true });
  const target = document.body.querySelector("[data-target]") ?? document.body;
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
  );
  return allowed;
}

describe("canUseShortcut", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("allows shortcuts when no control has focus", () => {
    expect(press("", " ")).toBe(true);
    expect(press("<div data-target></div>", "ArrowRight")).toBe(true);
  });

  it.each([
    "<button data-target></button>",
    "<button><span data-target></span></button>",
    '<a href="/" data-target></a>',
    "<details><summary data-target></summary></details>",
    '<div role="button" data-target></div>',
  ])("leaves Space to %s but allows arrow keys", (html) => {
    expect(press(html, " ")).toBe(false);
    expect(press(html, "ArrowRight")).toBe(true);
  });

  it.each([
    "<input data-target>",
    "<select data-target></select>",
    "<textarea data-target></textarea>",
    '<div contenteditable="true" data-target></div>',
    '<button role="radio" data-target></button>',
    '<button role="tab" data-target></button>',
  ])("leaves every key to %s", (html) => {
    expect(press(html, " ")).toBe(false);
    expect(press(html, "ArrowLeft")).toBe(false);
    expect(press(html, "Home")).toBe(false);
  });

  it("leaves browser key combinations alone", () => {
    expect(press("", "ArrowLeft", { altKey: true })).toBe(false);
    expect(press("", "ArrowLeft", { metaKey: true })).toBe(false);
    expect(press("", "Home", { ctrlKey: true })).toBe(false);
  });
});
