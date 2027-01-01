# Changelog

All notable changes to **educator** will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow the [version rule](.github/CONTRIBUTING.md#versions-and-releases), and every version before 2.0.0 is a pre-release.

## [Unreleased]

### Added

- **Hidden Summit (2D)**, a landscape on which Tabu Search needs the aspiration rule to reach the highest peak (#265).
- The AO* lab has a **Worked Example** tab that calculates every step in a table (#266).

### Changed

- Sorting labs have a legend that matches the marks on their bars. Slots written by Merge Sort and Insertion Sort are marked `NEW`, not `SWAP` (#263).
- Presets in the Greedy and Knapsack labs say what they show (#264).
- The Tabu Search lab lists forbidden directions instead of visited cells, and says for how many more moves each one stays forbidden (#265).
- A note above the revision matrix explains *complete*, *optimal*, and `N/A` (#266).
- The Master Theorem solver warns when `d` is almost, but not exactly, the critical exponent, and says which value gives Case 2 (#267).
- The project is published by **Codestuary Labs**, and the repository moved to [codestuary-labs/educator](https://github.com/codestuary-labs/educator). The app and the docs use the new name and address (#311).
- BFS, DFS, DB-DFS, DFID, and IDA* say below the grid in which order they try neighbors (#268).

### Fixed

- Merge Sort and Insertion Sort highlight the values that they compare. Both hold values outside the array while they overwrite it, and the bars showed whatever was left in the slots. The held values now appear below the bars, and old values are marked `OLD` (#263).
- **Greedy Fails**, **Greedy Detour Trap**, and **Short-vs-Early Trap** now show what their names say. Before, taking the best value per weight, Greedy Best-First, and taking the shortest activity first each found the best answer there (#264).
- The descriptions of the Australia, Hub & Rim, and Clustered Hubs presets, and the worked examples of IDA* and Random-Restart, match what the labs show (#264).
- The aspiration rule in Tabu Search can apply. The tabu list held visited cells, which can never beat the best value so far, so the rule in the text never did anything. The list now holds recent moves (#265).
- The Python template of the AO* lab is an AO* search. Before, it was an exhaustive search without estimates or cost revision (#266).
- The worked example of AO* no longer contains unfinished calculations (#266).
- The revision matrix shows `N/A` for the optimality of N-Queens, Backtracking, Forward Checking, and MRV. Every valid answer to these problems is equally good (#266).
- The Master Theorem solver explains each step in full. Before, the word *log* was missing from the combine work, and formula code such as `n^{2}` appeared in the text (#267).
- Formulas in the Master Theorem steps are no longer cut off on phones 320 pixels wide (#267).
- The quiz and flashcard about N-Queens give the right reason why 3×3 has no solution. A queen there doesn't attack every other square (#267).
- The classic game tree is called 2-ply, not 3-ply: one MAX move, then one MIN reply (#267).
- DFS shows the path that it took. Before, it could show a shortcut to a cell that it had reached the long way round (#268).

## [1.10.0] - 2026-12-31 (Pre-release)

Completes **M10.2 App Shell and Navigation**: every page has its own title, breadcrumbs show where you are, the mobile menu works by keyboard, and all labs share one layout. No address changed (closes #244).

### Added

- Every page is now described once, in one list that the sidebar, page titles, breadcrumbs, and browser tests share. Type checking rejects links to pages that don't exist, and tests fail if the list and the real pages differ (#255).
- Every page has its own title and description, so tabs, history, bookmarks, and screen readers can tell them apart (#256).
- Search engines get a sitemap, a robots file, and one preferred address for each lab that opens at two (#256).
- Nested pages show breadcrumbs in the top bar, with links to the levels above (#258).
- Unknown addresses show a **Page not found** page with the sidebar and links to each track (#260).
- If a page crashes, a message with **Try again** takes its place, and the sidebar keeps working (#260).
- Glossary, flashcard, and quiz filters that match nothing offer **Clear filters**. The quiz page was blank before (#260).

### Changed

- The browser remembers a collapsed sidebar, and it is already collapsed when the next page appears (#257).
- Labs no longer repeat the Everyday / Exam switch from the top bar. Text that depends on it now has a badge with the current mode (#259).
- All labs share one page layout and one set of study tabs, so a fix to them reaches every lab. They look the same as before (#261).
- `bun run lint` rejects code in `lib/` that imports from `components/` or `app/` (#261).
- Pages no longer show milestone codes or technical terms such as "M3 engine". Pages that aren't ready yet say **Coming soon** (#262).

### Fixed

- The sidebar stays in view while a long page scrolls (#257).
- The menu on small screens now keeps keyboard focus inside, stops the page behind it from scrolling, and returns focus to the menu button when it closes. It also closes when the window becomes wide enough for the sidebar (#257).
- Headings no longer skip a level, so screen reader users can move through a page by its headings (#259).
- Unknown labs answer with status 404, not 200 (#260).
- Explanations no longer show stray asterisks around words (#262).

### Removed

- Unused parts: the `zustand` and `@types/katex` packages, five images from the project template, and 37 design tokens (#262).

## [1.9.0] - 2026-12-30 (Pre-release)

Completes **M10.1 Stabilisation**: repairs to playback, the terminal lab, keyboard use, phone layout, and accessibility found after v1.8.0, with browser tests so they stay fixed (closes #243).

### Added

- Browser tests run on every pull request. They play a trace, save a shell file, use a lab by keyboard, reload in the dark theme, and check every page for sideways scrolling, console errors, and serious accessibility issues (#253).

### Changed

- Every release before v2.0.0 is now marked as a pre-release, including v1.0.0 to v1.8.0, because the final accessibility, security, and performance audits aren't done yet (#254).
- The contributing guide now has the rules for versions, releases, and closing issues, and is the only place that describes the branches (#254).

### Fixed

- Play now runs algorithm traces to the final step in labs and the homepage preview. Manual navigation still stops playback (#246).
- **Save file** in the terminal lab saves exactly what the editor shows. It no longer empties an unedited file or restores old text after a terminal write, unsaved edits are kept when switching files, and a failed save is reported (`#247`).
- Keyboard shortcuts no longer take keys from a focused control: `Space` on **Next** steps once, `Space` on **Mark known** marks the card, and arrow keys on filters and switches stay there. Flashcard shortcuts work as soon as the page opens (`#248`).
- Pages no longer scroll sideways on phones. Wide grids, tables, and trees scroll inside their own panels, from 320 px up (`#249`).
- Search grids, the N-Queens board, and the 2D landscape are announced to screen readers as tables with rows and cells, and names start with the text on screen. **Prev** is now **Previous** (`#250`).
- The terminal lab accepts names such as `constructor`, `toString`, and `__proto__` like any other name. Missing ones are now reported, they can be created, and a command that fails always shows a message (#251).
- The terminal lab scrolls to the newest output after each command (#251).
- Tables, pseudocode, code, formulas, and diagrams that don't fit can be reached with **Tab** and scrolled by keyboard. Panels that fit add no extra tab stops (#252).
- TSP cities can be selected and moved without a mouse, with **Selected city**, **X position**, and **Y position** (#252).
- TSP cities stay under the pointer while you drag them, and **Click to add** puts a city where you click. Both were up to 31 px off (#288).
- Small labels, quiz explanations, and ruled-out search cells are no longer faded, and all text at rest meets 4.5:1 contrast in both themes (#252).
- Primary buttons get darker instead of lighter on hover in the dark theme, so their text stays readable: 6.7:1 contrast, up from 3.7:1 (#252).
- The last column of the 6 × 6 N-Queens board is no longer cut off on 320 px screens (#252).

## [1.8.0] - 2026-12-29

Delivering **M10 Exam & Interview Preparation** (`/pen-and-paper`, `/practice`, `/flashcards`, `/glossary`) — engine-aligned Pen & Paper worked examples, a unified Practice Quiz bank with explanations on every right and wrong option, a live 33-algorithm Revision Matrix with read-only Python templates, active-recall Flashcards with missed-card queueing, and a paired Everyday/Exam CS Glossary (stack `#240`, PRs `#236`–`#239`, closes `#38`, `#206`–`#217`).

### Added

- Engine-aligned **Pen & Paper** worked-example catalog (`lib/prep/pen-and-paper.ts`), unified **Practice Quiz** bank & scoring engine (`lib/prep/quizzes.ts`), live 33-algorithm **Revision Matrix** & read-only Python template catalog (`lib/prep/matrix.ts`), active-recall **Flashcard** reducer (`lib/prep/flashcards.ts`), and paired CS **Glossary** (`lib/prep/glossary.ts`) (`#206`–`#208`).
- Unit tests verifying trace alignment, complete quiz option explanations, scoring, matrix coverage, flashcard missed-card filtering, and glossary uniqueness (`tests/prep/prep-engines.test.ts`) (`#209`).
- Four activated interactive workspaces (`/pen-and-paper`, `/practice`, `/flashcards`, `/glossary`), RTL component tests (`tests/prep/prep-workspaces.test.tsx`), and Zensical User Guide (`docs/user-guide/exam-prep.md`) (`#210`–`#217`).

### Changed

- Marked `/pen-and-paper`, `/practice`, `/flashcards`, and `/glossary` as `ready` in `lib/navigation.ts` (only `/progress` remains `planned` for M11) (`#214`).

## [1.7.0] - 2026-12-29

Delivering the **M9 Safe Virtual Linux Terminal** (`/shell`) — a fail-closed, browser-only virtual filesystem simulator with restricted parsing, allowlisted commands, pipes (`|`), output redirection (`>`, `>>`), click-to-build command composer, plain-text VFS tree viewer/editor, and 6 progressive guided missions (stack `#203`, PRs `#199`–`#202`, closes `#37`, `#187`–`#198`).

### Added

- Sandboxed browser-only Virtual Filesystem (`lib/shell/vfs.ts`), restricted tokenizer/parser rejecting shell injection/chaining/expansion/control chars (`lib/shell/parser.ts`), and explicit allowlisted execution engine supporting `pwd`, `ls`, `ls -la`, `cd`, `tree`, `cat`, `mkdir`, `touch`, `echo`, literal ReDoS-safe `grep`/`grep -n`, `wc -l`, `clear`, `help`, `|`, `>`, and `>>` (`#187`–`#189`).
- Six progressive guided missions (`lib/shell/missions.ts`), click-to-build composer block catalog (`lib/shell/composer.ts`), and unit/security/injection tests (`tests/shell/shell-engine.test.ts`) (`#190`–`#192`).
- Semantic-token `VfsTreeViewer` (with safe plain-text editor), `CommandComposer`, `TerminalPanel` (with `ArrowUp`/`ArrowDown` history & Everyday/Exam feedback), `MissionPanel`, full-width `ShellWorkspace`, and `/shell` route activation (`#193`–`#195`).
- RTL workspace component tests (`tests/shell/shell-workspace.test.tsx`), Zensical User Guide (`docs/user-guide/linux-terminal.md`), and Developer Security Boundary doc (`docs/developer-guide/shell-security.md`) (`#196`–`#198`).

### Changed

- Marked `/shell` as `ready` in `lib/navigation.ts` and on the homepage tracks grid (`#195`).

## [1.6.0] - 2026-12-29

Delivering the **M8 Advanced SMPS Lab** (`/smps/advanced`) covering Adversarial Search (**Minimax**, **Alpha-Beta Pruning**), Decomposition & Planning (**AO\***, **Goal Stack Planning / Blocks World**), and Map Coloring CSP (**Backtracking**, **Forward Checking**, **MRV**) (stack `#184`, PRs `#180`–`#183`, closes `#36`, `#167`–`#179`).

### Added

- Adversarial Search engine (`lib/algorithms/smps/advanced/adversarial/`): 3 textbook zero-sum game-tree presets with immutable leaf editing, M3-traced **Minimax** and **Alpha-Beta Pruning** with live `α`/`β` bounds, cutoff tracking, and equivalence comparison (`#167`–`#169`).
- Decomposition & Planning engine (`lib/algorithms/smps/advanced/planning/`): **AO\*** with Cost-Flipping Revision preset and exact recursive cost oracle, plus STRIPS **Goal Stack Planning** on Blocks World with precondition checks and `verifyBlocksWorldPlan` (`#170`, `#171`).
- Map Coloring CSP engine (`lib/algorithms/smps/advanced/csp/`): Australia, Hub & Rim, Diamond, and Triangle UNSAT presets, `isValidColoring`, and M3-traced **Backtracking**, **Forward Checking**, and **MRV** (`#172`, `#173`).
- Semantic-token SVG visualizers, full-width workspaces, extended 6-section `SmpsTrackNav`, and 8 statically prerendered `/smps/advanced/**` routes (`#174`–`#176`).
- Independent correctness unit tests, RTL workspace tests (`tests/smps/advanced-*.test.*`), and Zensical guides (`docs/user-guide/smps-advanced.md`, `docs/developer-guide/smps-advanced-contracts.md`) (`#177`–`#179`).

## [1.5.0] - 2026-12-29

Delivering the **M7 SMPS Optimization Lab** (`/smps/optimization`, 5 TSP Arena solvers, and 4 Local & Stochastic Search solvers on 1D/2D trap landscapes) with deterministic seeded execution (`createSeededRng`) and exact branch-and-bound optimality baselines (`n <= 9`) (stack `#164`, PRs `#160`–`#163`, closes `#35`, `#146`–`#159`).

### Added

- Shared SMPS TSP geometry/distance/tour helpers, 5 curated presets (incl. Crossing Trap, Classic 6, Clustered 10), and exact branch-and-bound oracle capped at `n <= 9` (`lib/algorithms/smps/optimization/tsp/`) (`#146`).
- Five pure M3-traced TSP solvers using deterministic `createSeededRng`: Nearest Neighbor, 2-Opt, Simulated Annealing, Genetic Algorithm with exported `orderCrossoverOX`, and Ant Colony Optimization with pheromone overlay (`#147`–`#150`).
- Local & Stochastic Search contracts, 4 trap landscapes (Local Maximum Trap, Flat Plateau, 2D Diagonal Ridge, Multi-Modal Rugged), and 4 traced solvers: Hill Climbing, Random-Restart, Simulated Annealing, and Tabu Search with aspiration criterion (`lib/algorithms/smps/optimization/local-search/`) (`#151`, `#152`).
- Semantic-token editable `TspCanvas` (drag/add/remove cities), `ConvergenceChart`, `TspArenaPanel`, 1D/2D `LandscapeVisualizer`, unified workspaces, shared `SmpsTrackNav`, and 11 statically prerendered `/smps/optimization/**` routes (`#153`–`#156`).
- Deterministic unit tests (incl. independent permutation oracle, OX invariants, trap proofs, `validateTraceInvariants`), workspace RTL component tests (`tests/smps/optimization-*.test.tsx`), and Zensical guides (`docs/user-guide/smps-optimization.md`, `docs/developer-guide/smps-optimization-contracts.md`) (`#157`–`#159`).

### Changed

- Added `SmpsTrackNav` across `/smps/path-search/**` and `/smps/optimization/**` pages and synced `README.md` / `docs/index.md` for M7 (`#156`, `#159`).

## [1.4.0] - 2026-12-29

Delivering the **M6 SMPS Path Search Lab** (`/smps`, `/smps/path-search`, and 9 statically prerendered `/smps/path-search/[algorithm]` routes) with all nine uninformed, cost-optimal, and heuristic search algorithms on a shared editable 2D grid with live Algorithm Race comparison (stack `#143`, PRs `#139`–`#142`, closes `#34`, `#126`–`#138`).

### Added

- Shared SMPS path-search grid contracts, deterministic N/E/S/W expansion order, 4 admissible heuristics (`manhattan`, `euclidean`, `chebyshev`, `zero`), 6 curated presets (incl. Weighted Terrain Trap and Unreachable Goal), and 9-algorithm registry (`lib/algorithms/smps/path-search/`) (`#126`, `#131`).
- Nine pure M3-traced search algorithms with Everyday/Exam narration, explicit completeness/optimality assumptions, read-only Python templates, and MCQs: BFS, DFS, DB-DFS, DFID (`#127`), Branch & Bound / Dijkstra (`#128`), Greedy Best-First (`#129`), A* & Weighted A* (`#130`), and IDA* with safety step cap (`#131`).
- Editable semantic-token `SearchGridVisualizer` (walls, weight-3 mud, start/goal, non-colour markers, optional `f`-scores), live `AlgorithmRacePanel`, unified full-width `PathSearchWorkspace`, and 11 statically prerendered `/smps` routes (`#132`–`#134`).
- Unit tests verifying optimality, weighted costs (Dijkstra/A*/IDA* 10 vs BFS 16), DB-DFS cutoff, Weighted A* `w`-admissibility, and `validateTraceInvariants` across all 9 algorithms, plus workspace component tests (`tests/smps/`) (`#135`, `#136`).
- Zensical guides for SMPS Path Search (`docs/user-guide/smps-path-search.md`) and trace contracts (`docs/developer-guide/smps-search-contracts.md`) (`#137`).

### Changed

- Marked `/smps` as `ready` in `lib/navigation.ts` and on the homepage tracks grid (`#134`).
- Synced `README.md` and `docs/index.md` for M6 (`#138`).

## [1.3.0] - 2026-12-29

Delivering the **M5 DAA Learning Lab** (`/daa` and `/daa/[topic]`) with KaTeX math rendering (`MathFormula`), Asymptotic Complexity explorer (Big O / Ω / Θ and 8 growth classes), M3-traced Greedy (Activity Selection), Dynamic Programming (0/1 Knapsack), and Backtracking (N-Queens) modules, and the verified Master Theorem solver (`T(n) = aT(n/b) + Θ(n^d log^k n)`) (PRs `#120`–`#123`, closes `#33`, `#104`–`#115`).

### Added

- Integrated `katex@0.19.4` and `@types/katex@0.16.8` with a Light/Dark-compatible, SSR/client-safe `MathFormula` renderer enforcing `trust: false` (`components/math/math-formula.tsx`) (`#104`).
- Added pure DAA contracts, presets, bounded numeric/interval parsers, and topic registry (`lib/algorithms/daa/{types,presets,index}.ts`) (`#105`, `#110`).
- Added Asymptotic Complexity engine (Big O / Ω / Θ, best/avg/worst cases, 8 growth classes with overflow-safe `log10` and Stirling duration formatting) (`lib/algorithms/daa/complexity.ts`) (`#106`).
- Added pure M3-traced DAA paradigm modules: Greedy Activity Selection with coin-change counterexample (`#107`), DP 0/1 Knapsack with traceback & pseudo-polynomial note (`#108`), and Backtracking N-Queens (`n=1..6`, exact counts) (`#109`).
- Added verified Master Theorem solver (`T(n) = aT(n/b) + Θ(n^d log^k n)`, Cases 1–3, extended Case 2, regularity check, non-applicable gap example) (`#110`).
- Added interactive DAA visualizers, Master Theorem UI, full-width `DaaLabWorkspace`, and statically prerendered `/daa` and `/daa/[topic]` routes (`#111`).
- Added M5 mathematical verification tests (incl. brute-force oracles & `validateTraceInvariants`), `MathFormula`/workspace component tests, and Zensical guides (`docs/user-guide/daa-lab.md`, `docs/developer-guide/math-rendering.md`) (`#112`–`#114`).

### Changed

- Marked `/daa` as `ready` in `lib/navigation.ts` and on the homepage tracks grid (`#111`).
- Synced `README.md` (KaTeX installed, M5 completed / M6 next) and `docs/index.md` (`#115`).

## [1.2.1] - 2026-12-29 (Pre-release)

UI layout polish pre-release fixing wide-screen horizontal margins, removing redundant page-header badges, compacting the footer, and cleaning up stale homepage labels.

### Fixed

- Expanded marketing header, footer, homepage sections, and application shell `<main>` to full fluid width (`w-full`) with responsive edge padding (`px-4 sm:px-6 lg:px-10 xl:px-12`) instead of `max-w-6xl` / `max-w-5xl` / `max-w-4xl` caps.
- Removed pill badges from page headers on the homepage hero, `/dashboard`, `/settings`, `TrackPlaceholder`, and `/dsa` workspace.
- Removed the duplicate logo from the marketing footer and reduced footer vertical padding (`py-10` → `py-4`).
- Removed the stale M2-era `Active build` line from the homepage hero and updated the DSA card on the homepage tracks grid from `Planned · M4` to `Ready` (`Open lab`).

## [1.2.0] - 2026-12-29

Delivering the **M4 DSA Learning Lab** (`/dsa` and `/dsa/[algorithm]`) with all 5 core sorting and searching modules built on the M3 algorithm engine, Everyday/Exam narration, edge-case presets, read-only Python reference templates, interactive practice quizzes, reference correctness & workspace tests, and Zensical documentation (PRs `#100`–`#103`, closes `#32`, `#88`–`#99`).

### Added

- Shared DSA state contracts, safe integer array/target parser, 7 edge-case presets, and algorithm registry (`lib/algorithms/dsa/{types,presets,index}.ts`) (`#88`, `#93`).
- Pure M3-backed DSA algorithm modules with Everyday/Exam narration, worked examples, complexity/assumptions, Python reference templates, and practice MCQs: Bubble Sort (`#89`), Insertion Sort (`#90`), Merge Sort (`#91`), Quick Sort with Lomuto last-element pivot (`#92`), and Binary Search with unsorted-input validation unified with the homepage preview (`#93`).
- Semantic-token `ArrayBarVisualizer` (positive, zero, and negative values), `BinarySearchVisualizer` (`LO`/`MID`/`HI` pointer badges and unsorted-input quick sort action), `PracticeQuiz`, unified `DsaLabWorkspace`, and statically prerendered `/dsa` and `/dsa/[algorithm]` routes (`#94`, `#95`).
- Reference correctness, trace invariant, input parser, and workspace component tests (`tests/dsa/algorithms.test.ts`, `tests/dsa/workspace.test.tsx`) (`#96`, `#97`).
- Zensical guides for the DSA Learning Lab (`docs/user-guide/dsa-lab.md`) and algorithm content authoring (`docs/developer-guide/content-authoring.md`) (`#98`).

### Changed

- Marked `/dsa` as `ready` in `lib/navigation.ts` and aligned `README.md` tagline with the GitHub repository description (`#95`, `#99`).
- Reused `lib/algorithms/dsa/binary-search.ts` directly from `lib/preview/binary-search.ts` to eliminate duplicated Binary Search logic (`#93`).

## [1.1.0] - 2026-12-28 (Pre-release)

Pre-release delivering the reusable M3 Learning and Algorithm Engine, homepage Binary Search preview migration, root directory tidy-up, tests, and architecture docs.

### Added

- Established pure M3 algorithm engine contracts (`lib/engine/types.ts`, `metadata.ts`, `trace.ts`, `testing.ts`, `rng.ts`, `playback.ts`, `viz-states.ts`) and shared accessible UI controls (`useTracePlayback`, `PlaybackControls`, `PseudocodePanel`, `TraceTable`, `VizLegend`) (PRs `#81`, `#82`, `#70`–`#76`).
- Added M3 engine unit and component tests (`tests/engine/`) and Developer Guide documentation with Mermaid architecture diagram (`docs/developer-guide/algorithm-engine.md`) (`#78`, `#79`).

### Changed

- Migrated homepage Binary Search preview (`lib/preview/binary-search.ts`, `components/marketing/interactive-preview.tsx`) onto the M3 engine (PR `#83`, `#77`).
- Moved community health files (`CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `SUPPORT.md`) into `.github/` and `vitest.setup.ts` into `tests/setup.ts` to keep the repository root clean.

## [1.0.0] - 2026-12-28

First versioned release delivering repository governance (M0), design system and theme architecture (M1), and the public homepage and 11-route learning application shell (M2). Interactive laboratories and exam-prep modules follow in subsequent releases (M3–M12).

### Added

- Preserved initial Next.js `16.5.3`, React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`, and Bun `1.3.14` scaffold (`5494f98`).
- Ignored local reference prototype in `.gitignore`, moved `educator_icon.svg` and `educator_logo.svg` to `public/brand/`, and recorded `lucide-react` and `zustand` dependencies (PR `#41`, closes `#2`).
- Added route-aware `typecheck` script (`next typegen && tsc --noEmit`), verbatim Apache License 2.0 (`LICENSE`), `NOTICE`, and `"license": "Apache-2.0"` metadata in `package.json` (PR `#42`, closes `#3`, `#4`).
- Replaced template `README.md` with Educator overview, added structured `.github/ISSUE_TEMPLATE/` forms and `.github/PULL_REQUEST_TEMPLATE.md`, and configured repository topics (PR `#43`, closes `#5`, `#7`, `#9`).
- Added `.github/workflows/ci.yml` quality gates workflow (`Quality Gates`: frozen install, typecheck, lint, build, `bun audit --audit-level=high`) (PR `#44`, closes `#10`).
- Added Zensical documentation foundation (`zensical.toml`, initial User Guide and Developer Guide in `docs/`) and strict CI `Docs Build` job (PR `#45`, closes `#11`).
- Added `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `SUPPORT.md`, and `CHANGELOG.md` (PR `#46`, closes `#12`–`#15`).
- Enabled GitHub required status checks (`Quality Gates`, `Docs Build`) on `development` and `main`, Private Vulnerability Reporting, Dependabot vulnerability alerts/security updates, and automatic branch deletion on merge; closed M0 Epic `#1` (`#6`, `#8`).
- Established centralised design token architecture (`styles/tokens.css`, `styles/themes/light.css`, `styles/themes/dark.css`, `styles/themes/visualization.css`), Tailwind CSS 4 `@theme inline` mapping, `@custom-variant dark`, and ESLint ignores for `site/**` and `.cache/**` (PR `#47`, closes `#17`–`#20`, `#25`, `#26`).
- Implemented dependency-free zero-flash root `ThemeProvider`, `lib/theme.ts` (`THEME_PREHYDRATION_SCRIPT`, `matchMedia` live OS sync, `localStorage` persistence with fallback, cross-tab sync), `ThemeSwitcher`, and `ThemeToggle` (PR `#48`, closes `#21`–`#24`).
- Added `EducatorMark`, `lib/cn.ts`, foundational semantic UI primitives (`Button`, `Input`, `Select`, `Card`, `Badge`, `Tabs`, `Table`, `Progress`, `CodeBlock`, native `Dialog`), and M1 foundation verification view in `app/page.tsx` (PR `#51`, reopening `#49`, closes `#27`).
- Added Vitest + React Testing Library + `jsdom` test suite (`16` tests covering token parity, WCAG AA contrast, zero hard-coded hex colours, theme provider, and UI primitives), wired `bun run test` into CI `Quality Gates`, added `docs/developer-guide/design-system.md` and `docs/user-guide/appearance.md`, and closed M1 Epic `#16` (PR `#50`, closes `#28`, `#29`).
- Added global Everyday / Exam learning-mode provider and switcher (`#54`), shared navigation configuration (`#55`), and pure Binary Search preview trace generator (`lib/preview/binary-search.ts`) (PR `#64`).
- Built responsive public landing page under `app/(marketing)/` with sticky header, interactive Binary Search preview, track overview, mode comparison, lab showcase, Pen & Paper / Exam Prep / OSS sections, and footer (PR `#65`, closes `#56`–`#59`).
- Built responsive `AppShell` and scaffolded all 11 learning workspace routes under `app/(app)/` including live `/settings` (PR `#66`, closes `#60`, `#61`).
- Added M2 Vitest + RTL tests (`tests/learning/`, `tests/marketing/`, `tests/shell/`) and updated Zensical docs (`docs/user-guide/navigation.md`, `docs/developer-guide/architecture.md`, `docs/index.md`), `README.md`, and `CHANGELOG.md` (`#62`, `#63`).

### Changed

- Renamed the stable branch from `main` to `staging` (preserving branch protection and required status checks `Quality Gates` and `Docs Build`) and updated CI triggers and documentation accordingly.
- Enabled merge commits for release promotions (`development` → `staging`) while keeping rebase-only linear history enforced on `development`.
