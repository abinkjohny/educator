export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type BrandTheme = "educator";

export const THEME_STORAGE_KEY = "educator-theme";
export const DEFAULT_THEME_MODE: ThemeMode = "system";
export const DEFAULT_BRAND_THEME: BrandTheme = "educator";
export const COLOR_SCHEME_MEDIA_QUERY = "(prefers-color-scheme: dark)";

export const THEME_MODES: readonly ThemeMode[] = ["light", "dark", "system"];

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia(COLOR_SCHEME_MEDIA_QUERY).matches ? "dark" : "light";
}

export function resolveTheme(
  mode: ThemeMode,
  systemTheme: ResolvedTheme,
): ResolvedTheme {
  return mode === "system" ? systemTheme : mode;
}

export function readStoredThemeMode(): ThemeMode {
  if (typeof window === "undefined") {
    return DEFAULT_THEME_MODE;
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(stored) ? stored : DEFAULT_THEME_MODE;
  } catch {
    return DEFAULT_THEME_MODE;
  }
}

export function writeStoredThemeMode(mode: ThemeMode): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Gracefully ignore unavailable or quota-limited storage.
  }
}

export function applyThemeToDocument(
  resolved: ResolvedTheme,
  brand: BrandTheme = DEFAULT_BRAND_THEME,
): void {
  if (typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.setAttribute("data-brand", brand);
  root.style.colorScheme = resolved;
}

/**
 * Synchronous pre-hydration script rendered in Server Component <head>
 * to prevent flash of wrong theme (FOUC) without triggering React 19
 * client-component <script> warnings.
 */
export const THEME_PREHYDRATION_SCRIPT = `(function(){try{var k=${JSON.stringify(
  THEME_STORAGE_KEY,
)};var m=localStorage.getItem(k);var valid=m==="light"||m==="dark"||m==="system";var mode=valid?m:${JSON.stringify(
  DEFAULT_THEME_MODE,
)};var sys=window.matchMedia&&window.matchMedia(${JSON.stringify(
  COLOR_SCHEME_MEDIA_QUERY,
)}).matches?"dark":"light";var r=mode==="system"?sys:mode;var el=document.documentElement;el.setAttribute("data-theme",r);el.setAttribute("data-brand",${JSON.stringify(
  DEFAULT_BRAND_THEME,
)});el.style.colorScheme=r;}catch(e){}})();`;
