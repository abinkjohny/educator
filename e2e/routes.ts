import { PAGES } from "@/lib/pages";

/** Every page of the app. `tests/lib/pages.test.ts` keeps the list complete. */
export const ROUTES: readonly string[] = PAGES.filter((entry) => entry.hasPage).map(
  (entry) => entry.path,
);
