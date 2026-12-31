const STORAGE_KEY = "educator-sidebar";
const CHANGE_EVENT = "educator-sidebar-change";

/** Tailwind's `lg`. From this width the sidebar replaces the menu. */
export const SIDEBAR_MEDIA_QUERY = "(min-width: 64rem)";

/**
 * Restores a collapsed sidebar before the first paint, so it never jumps while
 * the page loads. The `sidebar-collapsed` variant in `globals.css` reads the
 * attribute.
 */
export const SIDEBAR_PREHYDRATION_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEY}")==="collapsed")document.documentElement.dataset.sidebar="collapsed"}catch(e){}`;

export function isSidebarCollapsed(): boolean {
  return document.documentElement.dataset.sidebar === "collapsed";
}

export function setSidebarCollapsed(collapsed: boolean): void {
  const root = document.documentElement;
  if (collapsed) {
    root.dataset.sidebar = "collapsed";
  } else {
    delete root.dataset.sidebar;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, collapsed ? "collapsed" : "expanded");
  } catch {
    // Without storage, the choice lasts until the page is reloaded.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToSidebar(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}
