/** Controls that use arrow, Home, End, or character keys themselves. */
const USES_EVERY_KEY = [
  "input",
  "select",
  "textarea",
  '[contenteditable]:not([contenteditable="false"])',
  '[role="radio"]',
  '[role="slider"]',
  '[role="tab"]',
  '[role="textbox"]',
].join(",");

/** Controls that are activated with Space but have no use for arrow keys. */
const USES_SPACE = 'a[href],button,summary,[role="button"]';

export type ShortcutEvent = Pick<
  KeyboardEvent,
  "key" | "target" | "defaultPrevented" | "altKey" | "ctrlKey" | "metaKey"
>;

/**
 * Whether a page shortcut may act on this key press. Returns false when the
 * focused control, the browser, or an earlier handler already uses the key.
 */
export function canUseShortcut(event: ShortcutEvent): boolean {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
    return false;
  }
  if (!(event.target instanceof Element)) {
    return true;
  }
  if (event.target.closest(USES_EVERY_KEY)) {
    return false;
  }
  return event.key !== " " || event.target.closest(USES_SPACE) === null;
}
