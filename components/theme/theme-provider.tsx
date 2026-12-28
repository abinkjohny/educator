"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  COLOR_SCHEME_MEDIA_QUERY,
  DEFAULT_BRAND_THEME,
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getSystemTheme,
  isThemeMode,
  readStoredThemeMode,
  resolveTheme,
  writeStoredThemeMode,
  type BrandTheme,
  type ResolvedTheme,
  type ThemeMode,
} from "@/lib/theme";

export interface ThemeContextValue {
  /** Selected appearance mode: light, dark, or system. */
  theme: ThemeMode;
  /** Effective theme applied to the document: light or dark. */
  resolvedTheme: ResolvedTheme;
  /** Active brand theme seam for future palette extensions. */
  brand: BrandTheme;
  /** True once running hydrated on the client. */
  mounted: boolean;
  /** Persist and apply a new appearance mode. */
  setTheme: (mode: ThemeMode) => void;
  /** Explicitly switch between light and dark modes. */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const noopSubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

function readInitialThemeState(): {
  theme: ThemeMode;
  systemTheme: ResolvedTheme;
} {
  if (typeof window === "undefined") {
    return { theme: DEFAULT_THEME_MODE, systemTheme: "light" };
  }
  return {
    theme: readStoredThemeMode(),
    systemTheme: getSystemTheme(),
  };
}

export interface ThemeProviderProps {
  children: ReactNode;
  brand?: BrandTheme;
}

export function ThemeProvider({
  children,
  brand = DEFAULT_BRAND_THEME,
}: ThemeProviderProps) {
  const mounted = useSyncExternalStore(
    noopSubscribe,
    getClientMounted,
    getServerMounted,
  );
  const [theme, setThemeState] = useState<ThemeMode>(
    () => readInitialThemeState().theme,
  );
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(
    () => readInitialThemeState().systemTheme,
  );

  const resolvedTheme = resolveTheme(theme, systemTheme);

  useEffect(() => {
    applyThemeToDocument(resolvedTheme, brand);
  }, [resolvedTheme, brand]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mediaQuery = window.matchMedia(COLOR_SCHEME_MEDIA_QUERY);
    const handleMediaChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    mediaQuery.addEventListener("change", handleMediaChange);
    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) {
        return;
      }
      setThemeState(isThemeMode(event.newValue) ? event.newValue : DEFAULT_THEME_MODE);
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setTheme = useCallback(
    (mode: ThemeMode) => {
      const currentSystem = getSystemTheme();
      setThemeState(mode);
      setSystemTheme(currentSystem);
      writeStoredThemeMode(mode);
      applyThemeToDocument(resolveTheme(mode, currentSystem), brand);
    },
    [brand],
  );

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(next);
  }, [resolvedTheme, setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: mounted ? theme : DEFAULT_THEME_MODE,
      resolvedTheme: mounted ? resolvedTheme : "light",
      brand,
      mounted,
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, brand, mounted, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
