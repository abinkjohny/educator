import { DAA_TOPIC_SLUGS } from "@/lib/algorithms/daa";
import { DSA_ALGORITHM_SLUGS } from "@/lib/algorithms/dsa";
import { ADVERSARIAL_SLUGS } from "@/lib/algorithms/smps/advanced/adversarial";
import { CSP_SLUGS } from "@/lib/algorithms/smps/advanced/csp";
import { PLANNING_SLUGS } from "@/lib/algorithms/smps/advanced/planning";
import { LOCAL_SEARCH_SLUGS } from "@/lib/algorithms/smps/optimization/local-search";
import { TSP_SOLVER_SLUGS } from "@/lib/algorithms/smps/optimization/tsp";
import { PATH_SEARCH_SLUGS } from "@/lib/algorithms/smps/path-search";
import { APP_NAV_ITEMS } from "@/lib/navigation";

const under = (base: string, slugs: readonly string[]) =>
  slugs.map((slug) => `${base}/${slug}`);

/**
 * Every page of the app, built from its own navigation and registries. A new
 * entry in either is covered by itself. `tests/lib/browser-test-routes.test.ts`
 * fails if a page in `app/` is missing here.
 */
export const ROUTES: readonly string[] = [
  "/",
  ...APP_NAV_ITEMS.map((item) => item.href),
  ...under("/dsa", DSA_ALGORITHM_SLUGS),
  ...under("/daa", DAA_TOPIC_SLUGS),
  ...under("/smps", ["path-search", "optimization", "advanced"]),
  ...under("/smps/path-search", PATH_SEARCH_SLUGS),
  ...under("/smps/optimization/tsp", TSP_SOLVER_SLUGS),
  ...under("/smps/optimization/local-search", LOCAL_SEARCH_SLUGS),
  ...under("/smps/advanced/adversarial", ADVERSARIAL_SLUGS),
  ...under("/smps/advanced/planning", PLANNING_SLUGS),
  ...under("/smps/advanced/csp", CSP_SLUGS),
];
